import React from 'react';
import {fireEvent, render, screen} from '@testing-library/react-native';
import AddFood from './AddFood';
import {fromForm} from '../domain/food';
import type {DiaryEntry} from '../domain/diary';
import CreateFood from './CreateFood';

const TODAY = new Date(2026, 8, 16);
const ate = (name: string, date: string, over: Partial<DiaryEntry> = {}): DiaryEntry => ({
  id: `${date}-${name}`, date, foodId: name, name, portion: '40 g', portionG: 40,
  kcal: 152, proteinG: 5, carbsG: 27, fatG: 3, meal: 'Breakfast', ...over,
});

/** Finds one of the foods that come with the app: nothing is listed until it is eaten. */
const find = (text: string) =>
  fireEvent.changeText(screen.getByLabelText('Search foods and brands'), text);

describe('Add food, from your own diary', () => {
  it('lists what you ate this week, and nothing you did not', async () => {
    await render(<AddFood entries={[ate('Kedgeree', '2026-09-15')]} today={TODAY} />);

    expect(screen.getByText('EATEN THIS WEEK')).toBeTruthy();
    expect(screen.getByText('Kedgeree')).toBeTruthy();
    expect(screen.queryByText('Porridge oats')).toBeNull();
  });

  it('puts what you log most first under Frequent', async () => {
    await render(
      <AddFood
        entries={[ate('Kedgeree', '2026-09-14'), ate('Kedgeree', '2026-09-15'), ate('Toast', '2026-09-16')]}
        today={TODAY}
      />,
    );
    expect(screen.getAllByText(/^(Kedgeree|Toast)$/)[0].props.children).toBe('Toast');

    await fireEvent.press(screen.getByText('Frequent'));
    expect(screen.getAllByText(/^(Kedgeree|Toast)$/)[0].props.children).toBe('Kedgeree');
  });

  it('finds something you ate before the database does, and marks it yours', async () => {
    await render(<AddFood entries={[ate('Chicken pie', '2026-05-01')]} today={TODAY} />);
    await fireEvent.changeText(screen.getByLabelText('Search foods and brands'), 'chicken');

    expect(screen.getAllByText(/^Chicken/)[0].props.children).toBe('Chicken pie');
    expect(screen.getAllByText('YOURS')).toHaveLength(1);
  });

  it('logs it again at the amount you last had', async () => {
    const onAdd = jest.fn();
    await render(
      <AddFood entries={[ate('Kedgeree', '2026-09-15', {portion: '300 g', portionG: 300, kcal: 450})]} today={TODAY} onAdd={onAdd} />,
    );
    await fireEvent.press(screen.getByLabelText('Add Kedgeree'));
    await fireEvent.press(screen.getByText('Add 1 item'));

    expect(onAdd).toHaveBeenCalledWith([expect.objectContaining({id: 'Kedgeree', portion: '300 g', kcal: 450})]);
  });

  it('shows a food you made and then ate once, not twice', async () => {
    const made = fromForm({name: 'Tuna', brand: '', servingG: '51', kcal: '55', proteinG: '', carbsG: '', fatG: ''})!;
    await render(<AddFood created={[made]} entries={[ate('Tuna', '2026-09-16', {foodId: made.id})]} today={TODAY} />);

    expect(screen.getAllByText('Tuna')).toHaveLength(1);
  });

  it('says so when there is nothing to count yet', async () => {
    await render(<AddFood />);

    await fireEvent.press(screen.getByText('Frequent'));
    expect(screen.getByText(/Nothing yet. What you log most/)).toBeTruthy();
    await fireEvent.press(screen.getByText('My foods'));
    expect(screen.getByText(/Nothing yet. Create a food/)).toBeTruthy();
  });
});

describe('Add food', () => {
  it('does not tell somebody new they have eaten things they have not', async () => {
    await render(<AddFood />);

    expect(screen.getByText('EATEN THIS WEEK')).toBeTruthy();
    expect(screen.getByText(/Nothing yet this week. Search for a food/)).toBeTruthy();
    expect(screen.queryByText('Porridge oats')).toBeNull();
    expect(screen.getByText('Create a food')).toBeTruthy();
  });

  it('keeps what you picked while you search for the next thing', async () => {
    const onAdd = jest.fn();
    await render(<AddFood onAdd={onAdd} />);
    await find('oats');
    await fireEvent.press(screen.getByLabelText('Add Porridge oats'));
    await fireEvent.press(screen.getByLabelText('Clear search'));
    expect(screen.getByText('Add 1 item')).toBeTruthy();

    await find('milk');
    await fireEvent.press(screen.getByLabelText('Add Semi-skimmed milk'));
    await fireEvent.press(screen.getByText('Add 2 items'));

    expect(onAdd.mock.calls[0][0].map((f: {id: string}) => f.id)).toEqual(['oats', 'milk']);
  });

  it('replaces the list with results as soon as you type', async () => {
    await render(<AddFood />);

    await fireEvent.changeText(
      screen.getByLabelText('Search foods and brands'),
      'chicken',
    );

    expect(screen.getByText('6 RESULTS')).toBeTruthy();
    expect(screen.getByText('Chicken breast, grilled')).toBeTruthy();
    // Nothing logged and nothing made, so none of it is theirs.
    expect(screen.queryByText('YOURS')).toBeNull();
    expect(screen.queryByText('EATEN THIS WEEK')).toBeNull();
  });

  it('says so plainly when nothing matches, rather than showing an empty list', async () => {
    await render(<AddFood />);

    await fireEvent.changeText(
      screen.getByLabelText('Search foods and brands'),
      'quinoa',
    );

    expect(screen.getByText(/Nothing matches/)).toBeTruthy();
  });

  it('counts what you pick, and hands the lot back at once', async () => {
    const onAdd = jest.fn();
    await render(<AddFood onAdd={onAdd} />);

    await find('oats');
    await fireEvent.press(screen.getByLabelText('Add Porridge oats'));
    expect(screen.getByText('Add 1 item')).toBeTruthy();

    await find('milk');
    await fireEvent.press(screen.getByLabelText('Add Semi-skimmed milk'));
    expect(screen.getByText('Add 2 items')).toBeTruthy();
    expect(screen.getByText('250 kcal')).toBeTruthy();

    await fireEvent.press(screen.getByText('Add 2 items'));
    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onAdd.mock.calls[0][0].map((f: {id: string}) => f.id)).toEqual([
      'oats',
      'milk',
    ]);
  });

  it('opens the food rather than logging it when you tap the row', async () => {
    const onOpenDetail = jest.fn();
    await render(<AddFood onOpenDetail={onOpenDetail} />);
    await find('oats');

    await fireEvent.press(screen.getByText('Porridge oats'));

    expect(onOpenDetail).toHaveBeenCalledWith(
      expect.objectContaining({id: 'oats'}),
    );
    // Tapping the row did not select it — only the + does that.
    expect(screen.queryByText('Add 1 item')).toBeNull();
  });

  it('lets you change your mind about an item', async () => {
    await render(<AddFood />);

    await find('oats');
    // The + adds it; the control then offers to take it back off.
    await fireEvent.press(screen.getByLabelText('Add Porridge oats'));
    await fireEvent.press(screen.getByLabelText('Remove Porridge oats'));

    expect(screen.queryByText('Add 1 item')).toBeNull();
  });
});

describe('Create a food', () => {
  it('offers the label scanner before asking anyone to type seven numbers', async () => {
    await render(<CreateFood />);

    expect(screen.getByText('Scan the label instead')).toBeTruthy();
    expect(screen.getByText(/Only a name and the calories are required/)).toBeTruthy();
  });

  it('lets every field be typed into, and hands back what was typed', async () => {
    const onSave = jest.fn();
    await render(<CreateFood onSave={onSave} />);

    await fireEvent.changeText(screen.getByLabelText('NAME'), 'Mum’s jollof rice');
    await fireEvent.changeText(screen.getByLabelText('BRAND'), 'Homemade');
    await fireEvent.changeText(screen.getByLabelText('SERVING'), '250');
    await fireEvent.changeText(screen.getByLabelText('CALORIES'), '418');
    await fireEvent.changeText(screen.getByLabelText('PROTEIN'), '9.4');
    await fireEvent.changeText(screen.getByLabelText('CARBS'), '76.0');
    await fireEvent.changeText(screen.getByLabelText('FAT'), '8.2');
    await fireEvent.press(screen.getByText('Save food'));

    expect(onSave).toHaveBeenCalledWith({
      name: 'Mum’s jollof rice',
      brand: 'Homemade',
      servingG: '250',
      kcal: '418',
      proteinG: '9.4',
      carbsG: '76.0',
      fatG: '8.2',
    });
  });

  it('saves with the macros left blank, because the note promises that', async () => {
    const onSave = jest.fn();
    await render(<CreateFood onSave={onSave} />);

    await fireEvent.changeText(screen.getByLabelText('NAME'), 'Leftovers');
    await fireEvent.changeText(screen.getByLabelText('CALORIES'), '300');
    await fireEvent.press(screen.getByText('Save food'));

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({name: 'Leftovers', kcal: '300', proteinG: ''}),
    );
  });
});

describe('The filter chips on Add food', () => {
  it('starts on Recent and swaps the list when another is picked', async () => {
    await render(<AddFood entries={[ate('Kedgeree', '2026-09-16')]} today={TODAY} />);

    expect(screen.getByText('EATEN THIS WEEK')).toBeTruthy();

    await fireEvent.press(screen.getByText('Frequent'));
    expect(screen.getByText('MOST LOGGED')).toBeTruthy();

    await fireEvent.press(screen.getByText('My foods'));
    expect(screen.getByText('FOODS YOU MADE')).toBeTruthy();
    // Eaten is not the same as made.
    expect(screen.queryByText('Kedgeree')).toBeNull();
  });

  it('keeps the chips out of the way while searching', async () => {
    await render(<AddFood />);
    await fireEvent.changeText(
      screen.getByLabelText('Search foods and brands'),
      'chicken',
    );

    expect(screen.queryByText('Frequent')).toBeNull();
    expect(screen.getByText(/RESULTS$/)).toBeTruthy();
  });
});

/**
 * Foods you created yourself. Until there was a store they were a fixture, so
 * the screen could show them and you could never add one.
 */
describe('your own foods', () => {
  const tuna = fromForm({
    name: 'Skipjack tuna',
    brand: 'Aldi',
    servingG: '51',
    kcal: '55',
    proteinG: '12.7',
    carbsG: '0',
    fatG: '0.5',
  })!;

  it('lists it under My foods', async () => {
    await render(<AddFood created={[tuna]} />);

    await fireEvent.press(screen.getByText('My foods'));

    expect(screen.getByText('Skipjack tuna')).toBeTruthy();
    expect(screen.getByText('Aldi · 51 g · P 12.7 C 0 F 0.5')).toBeTruthy();
  });

  it('hands it back when it is picked, like any other food', async () => {
    const onAdd = jest.fn();
    await render(<AddFood created={[tuna]} onAdd={onAdd} />);

    await fireEvent.press(screen.getByText('My foods'));
    await fireEvent.press(screen.getByLabelText('Add Skipjack tuna'));
    await fireEvent.press(screen.getByText('Add 1 item'));

    expect(onAdd).toHaveBeenCalledWith([expect.objectContaining({name: 'Skipjack tuna'})]);
  });
});

/**
 * Saved meals is designed and not built, and the chip sits in a row of three
 * that work. Tapping it mid-search is a commitment, so it says what the thing
 * is rather than switching the list to an empty one — which is what it used to
 * do, and read as a bug.
 */
describe('a filter that is not built', () => {
  it('asks for the sheet rather than showing an empty list', async () => {
    const onSoon = jest.fn();
    await render(<AddFood onSoon={onSoon} />);

    await fireEvent.press(screen.getByText('Meals'));

    expect(onSoon).toHaveBeenCalledWith('Meals');
  });

  it('leaves the list on what it was showing', async () => {
    await render(<AddFood onSoon={jest.fn()} />);

    await fireEvent.press(screen.getByText('Meals'));

    // Still the recent list behind the sheet.
    expect(screen.getByText('EATEN THIS WEEK')).toBeTruthy();
  });

  it('keeps the chips that do work switching the list', async () => {
    await render(<AddFood onSoon={jest.fn()} />);

    await fireEvent.press(screen.getByText('My foods'));

    expect(screen.getByText(/YOUR OWN|MY FOODS/i)).toBeTruthy();
  });
});

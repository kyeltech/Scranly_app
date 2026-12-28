/** Saved meals, walked the way a person does, with the stores read as well as the screen. */
import React from 'react';
import {fireEvent, render, screen, waitFor, within} from '@testing-library/react-native';
import Root from './Root';
import {memoryDiary, memoryFoods, memoryMeals, memoryStore} from '../store/memory';
import {kyel, kyelsGoal} from '../fixtures/profile';
import {food} from '../domain/food';
import type {DiaryEntry} from '../domain/diary';
import type {SavedMeal} from '../domain/meals';

const oats = food({id: 'oats', name: 'Porridge oats', brand: 'Quaker', portion: '40 g', portionG: 40, kcal: 152, proteinG: 5, carbsG: 27, fatG: 3});
const milk = food({id: 'milk', name: 'Semi-skimmed milk', brand: 'Tesco', portion: '200 ml', kcal: 98, proteinG: 7, carbsG: 10, fatG: 3});
const usual: SavedMeal = {id: 'm', name: 'Usual breakfast', items: [{foodId: 'oats', portionG: 40}, {foodId: 'milk', servings: 1}]};
const just: SavedMeal = {id: 'j', name: 'Just oats', items: [{foodId: 'oats', portionG: 40}]};
const entry = (id: string, over: Partial<DiaryEntry> = {}): DiaryEntry => ({
  id, date: '2026-09-16', foodId: 'oats', name: 'Porridge oats', brand: 'Quaker', portion: '40 g', portionG: 40,
  kcal: 152, proteinG: 5, carbsG: 27, fatG: 3, meal: 'Breakfast', ...over,
});

const open = async ({meals = [], foods = [], entries = []}: {meals?: SavedMeal[]; foods?: ReturnType<typeof food>[]; entries?: DiaryEntry[]} = {}) => {
  const stores = {diary: memoryDiary(entries), foods: memoryFoods(foods), meals: memoryMeals(meals)};
  await render(<Root store={memoryStore({profile: kyel, goal: kyelsGoal})} {...stores} initialRoute="Today" />);
  await waitFor(() => expect(screen.getByText('Log food')).toBeTruthy());
  return stores;
};
const press = (text: string) => fireEvent.press(screen.getByText(text));
const tap = (label: string) => fireEvent.press(screen.getByLabelText(label));
const type = (label: string, text: string) => fireEvent.changeText(screen.getByLabelText(label), text);
const toMeals = async () => {
  await tap('Add to Breakfast');
  await press('Meals');
};
const breakfast = () => within(screen.getByTestId('meal-Breakfast'));

describe('making a meal', () => {
  it('starts from nothing, picks foods, needs a name, and is there to log', async () => {
    const {meals, foods} = await open();
    await toMeals();
    expect(screen.getByText('No saved meals yet')).toBeTruthy();
    await press('Make a meal');
    expect(screen.getByRole('button', {name: 'Save meal'})).toBeDisabled();

    await press('Add a food');
    expect(screen.getByText('Add foods to this meal')).toBeTruthy();
    await type('Search foods and brands', 'oats');
    await tap('Add Porridge oats');
    await type('Search foods and brands', 'milk');
    await tap('Add Semi-skimmed milk');
    await press('Add 2 foods');

    expect(screen.getByText('Give it a name so you can find it again.')).toBeTruthy();
    expect(screen.getByRole('button', {name: 'Save meal'})).toBeDisabled();
    await type('NAME', 'Usual breakfast');
    await press('Save meal');

    await waitFor(() => expect(screen.getByText('YOUR MEALS')).toBeTruthy());
    expect(screen.getByText('Porridge oats, Semi-skimmed milk')).toBeTruthy();
    expect(await meals.read()).toEqual([
      expect.objectContaining({name: 'Usual breakfast', items: [{foodId: 'oats', portionG: 40}, {foodId: 'milk', servings: 1}]})]);
    expect((await foods.read()).map(f => f.id)).toEqual(['oats', 'milk']);
  });

  it('does not put its foods among the ones you made', async () => {
    await open({meals: [usual], foods: [oats, milk]});
    await tap('Add to Breakfast');
    await press('My foods');
    expect(screen.queryByText('Porridge oats')).toBeNull();
  });

  it('keeps what you had when it will not save', async () => {
    const {meals} = await open({meals: [usual], foods: [oats, milk]});
    meals.write = async () => { throw new Error('disk full'); };
    await toMeals();
    await press('Usual breakfast');
    await press('Edit');
    await type('NAME', 'Weekday breakfast');
    await press('Save changes');

    expect(await screen.findByText(/did not save/)).toBeTruthy();
    expect(screen.getByLabelText('NAME').props.value).toBe('Weekday breakfast');
  });
});

describe('logging a meal', () => {
  it('logs separate foods with one tap, and takes them back with one', async () => {
    const {diary} = await open({meals: [usual], foods: [oats, milk]});
    await toMeals();
    await tap('Log Usual breakfast');

    await waitFor(() => expect(screen.getByText('Usual breakfast logged, 2 foods')).toBeTruthy());
    expect(breakfast().getByText('Porridge oats')).toBeTruthy();
    expect(breakfast().getByText('200 ml')).toBeTruthy();
    expect((await diary.read()).map(e => [e.foodId, e.kcal, e.meal])).toEqual([['oats', 152, 'Breakfast'], ['milk', 98, 'Breakfast']]);

    await press('Undo');
    await waitFor(() => expect(screen.queryByText('Undo')).toBeNull());
    expect(await diary.read()).toEqual([]);
  });

  it('can go to another meal from its own page', async () => {
    const {diary} = await open({meals: [usual], foods: [oats, milk]});
    await toMeals();
    await press('Usual breakfast');
    expect(screen.getByText('2 FOODS')).toBeTruthy();
    await press('Snack');
    await press('Log to snack');

    await waitFor(() => expect(screen.getByText('Usual breakfast logged, 2 foods')).toBeTruthy());
    expect((await diary.read()).map(e => e.meal)).toEqual(['Snack', 'Snack']);
  });

  it('logs none of it when the store refuses, and says so where you are', async () => {
    const {diary} = await open({meals: [usual], foods: [oats, milk]});
    diary.addAll = async () => { throw new Error('disk full'); };
    await toMeals();
    await tap('Log Usual breakfast');

    expect(await screen.findByText(/nothing is half logged/)).toBeTruthy();
    expect(await diary.read()).toEqual([]);
  });
});

describe('changing a meal', () => {
  const edit = async () => {
    const stores = await open({meals: [usual], foods: [oats, milk]});
    await toMeals();
    await press('Usual breakfast');
    await press('Edit');
    return stores;
  };

  it('changes an amount, takes a food out, and saves both', async () => {
    const {meals} = await edit();
    await tap('Porridge oats, 40 g, change');
    expect(screen.getByText('In Usual breakfast')).toBeTruthy();
    await press('80 g');
    await press('Use this amount');
    await tap('Take out Semi-skimmed milk');
    expect(screen.getByText('304')).toBeTruthy();
    await press('Save changes');

    await waitFor(() => expect(screen.getByText('1 FOOD')).toBeTruthy());
    expect((await meals.read())[0].items).toEqual([{foodId: 'oats', portionG: 80}]);
  });

  it('will not save a meal with nothing in it', async () => {
    await edit();
    await tap('Take out Semi-skimmed milk');
    await tap('Take out Porridge oats');
    expect(screen.getByText('Add at least one food to save this meal.')).toBeTruthy();
    expect(screen.getByRole('button', {name: 'Save changes'})).toBeDisabled();
  });

  it('asks before deleting, and keeps the foods', async () => {
    const {meals, foods} = await edit();
    await press('Delete this meal');
    expect(screen.getByText('Delete Usual breakfast?')).toBeTruthy();
    await press('Keep it');
    await press('Delete this meal');
    await press('Delete it');

    await waitFor(() => expect(screen.getByText('No saved meals yet')).toBeTruthy());
    expect(await meals.read()).toEqual([]);
    expect(await foods.read()).toHaveLength(2);
  });
});

describe('the menu beside a meal on Today', () => {
  it('saves what is there as a meal, and offers to show it', async () => {
    const {meals, foods} = await open({entries: [entry('a'), entry('b', {foodId: 'milk', name: 'Semi-skimmed milk', portion: '200 ml', portionG: undefined, kcal: 98})]});
    await tap('Breakfast options');
    expect(screen.getByText('2 foods · 250 kcal')).toBeTruthy();
    await press('Save as a meal');
    expect(screen.getByLabelText('NAME').props.value).toBe('Usual breakfast');
    await press('Save meal');

    await waitFor(() => expect(screen.getByText('Usual breakfast saved')).toBeTruthy());
    expect((await meals.read())[0].items).toEqual([{foodId: 'oats', portionG: 40}, {foodId: 'milk', servings: 1}]);
    expect((await foods.read()).map(f => f.name)).toEqual(['Porridge oats', 'Semi-skimmed milk']);

    await press('See it');
    expect(screen.getByText('Saved meal')).toBeTruthy();
  });

  it('leaves a quick add out, and says why', async () => {
    const {meals} = await open({entries: [entry('a'), entry('q', {kind: 'quick', foodId: undefined, name: 'Coffee out', portion: 'Quick add'})]});
    await tap('Breakfast options');
    await press('Save as a meal');
    expect(screen.getByText(/Coffee out is left out/)).toBeTruthy();
    await press('Save meal');
    await waitFor(() => expect(screen.getByText('Usual breakfast saved')).toBeTruthy());
    expect((await meals.read())[0].items).toHaveLength(1);
  });

  it('is not on a meal with nothing in it', async () => {
    await open();
    expect(screen.queryByLabelText('Breakfast options')).toBeNull();
  });
});

describe('correcting a food that meals use', () => {
  const toFood = async () => {
    const stores = await open({meals: [usual, just], foods: [oats, milk], entries: [entry('a')]});
    await toMeals();
    await press('Usual breakfast');
    await tap('Edit Porridge oats');
    return stores;
  };

  it('changes every meal and no past day', async () => {
    const {diary} = await toFood();
    expect(screen.getByText(/2 saved meals use this food/)).toBeTruthy();
    await type('CALORIES', '150');
    await press('Save changes');

    await waitFor(() => expect(screen.getByText('248')).toBeTruthy());
    expect((await diary.read())[0].kcal).toBe(152);
  });

  it('keeps millilitres when nobody touched the serving', async () => {
    const {foods} = await open({meals: [usual], foods: [oats, milk]});
    await toMeals();
    await press('Usual breakfast');
    await tap('Edit Semi-skimmed milk');
    await type('CALORIES', '100');
    await press('Save changes');
    await waitFor(() => expect(screen.getByText('252')).toBeTruthy());
    expect((await foods.read())[1]).toMatchObject({id: 'milk', portion: '200 ml', kcal: 100});
  });

  it('says which meals a food leaves behind before removing it', async () => {
    const {meals, foods, diary} = await toFood();
    await press('Remove this food');
    expect(screen.getByText('Remove Porridge oats?')).toBeTruthy();
    expect(screen.getByText(/Usual breakfast keeps 1 other food/)).toBeTruthy();
    expect(screen.getByText(/Just oats has nothing else in it/)).toBeTruthy();
    await press('Remove it');

    await waitFor(() => expect(screen.getByText('1 FOOD')).toBeTruthy());
    expect((await meals.read()).map(m => [m.name, m.items.length])).toEqual([['Usual breakfast', 1]]);
    expect((await foods.read()).map(f => f.id)).toEqual(['milk']);
    expect(await diary.read()).toHaveLength(1);
  });
});

describe('a meal that goes with its last food', () => {
  it('lands on the list, not on the page of a meal that has gone', async () => {
    const {meals} = await open({meals: [just], foods: [oats]});
    await toMeals();
    await press('Just oats');
    await tap('Edit Porridge oats');
    await press('Remove this food');
    await press('Remove it');

    await waitFor(() => expect(screen.getByText('No saved meals yet')).toBeTruthy());
    expect(await meals.read()).toEqual([]);
  });
});

describe('a food kept on the phone', () => {
  it('is offered with the corrected numbers, not the ones it was logged with', async () => {
    await open({foods: [{...oats, kcal: 150}], entries: [entry('a')]});
    await tap('Add to Lunch');
    await tap('Add Porridge oats');
    expect(screen.getByText('150 kcal')).toBeTruthy();
  });

  it('can be typed in for a meal without being logged', async () => {
    const {diary, foods} = await open({meals: [usual], foods: [oats, milk]});
    await toMeals();
    await press('Usual breakfast');
    await press('Edit');
    await press('Add a food');
    await tap('Scan a barcode');
    // The scanner's own way out, for a pack that nobody has scanned before.
    await press('Label');
    await tap('Take the photo');
    await press('Save this food');
    await type('NAME', 'Honey');
    await press('Save food');

    await waitFor(() => expect(screen.getByText('Edit meal')).toBeTruthy());
    expect(screen.getByText('Honey')).toBeTruthy();
    expect(await diary.read()).toEqual([]);
    expect((await foods.read()).map(f => f.name)).toContain('Honey');
  });
});

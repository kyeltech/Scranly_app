import {food} from './food';
import type {FoodItem} from './food';
import {amountOf, foodFor, follow, itemsFrom, mealFrom, removalNote, usedBy, withItem, withoutFood} from './meals';
import type {SavedMeal} from './meals';

const oats = food({id: 'oats', name: 'Porridge oats', brand: 'Quaker', portion: '40 g', portionG: 40, kcal: 152, proteinG: 5, carbsG: 27, fatG: 3});
const milk = food({id: 'milk', name: 'Milk', portion: '200 ml', kcal: 98, proteinG: 7, carbsG: 10, fatG: 3});
const cube = food({id: 'cube', name: 'Stock cube', portion: '1 cube', kcal: 20, proteinG: 1, carbsG: 2, fatG: 1});
const at = (item: FoodItem, portion: string, portionG?: number, kcal = 1) => food({...item, portion, portionG, kcal});
const kept = [oats, milk, cube];
const breakfast: SavedMeal = {id: 'm', name: 'Usual breakfast', items: [{foodId: 'oats', portionG: 40}, {foodId: 'milk', servings: 1}]};

describe('a food in a saved meal', () => {
  it('is an amount and a link, with no numbers of its own', () => {
    expect(itemsFrom([at(oats, '60 g', 60), at(milk, '100 ml'), cube], kept).items).toEqual([
      {foodId: 'oats', portionG: 60}, {foodId: 'milk', servings: 0.5}, {foodId: 'cube', servings: 1}]);
  });

  it('brings along a food the phone does not have yet, once', () => {
    const {items, extra} = itemsFrom([oats, at(oats, '20 g', 20)], []);
    expect(items).toEqual([{foodId: 'oats', portionG: 60}]);
    expect(extra).toEqual([oats]);
    expect(itemsFrom([oats], kept).extra).toEqual([]);
  });

  it('comes back at its amount', () => {
    expect(foodFor({foodId: 'oats', portionG: 80}, kept)).toMatchObject({portion: '80 g', kcal: 304});
    expect(foodFor({foodId: 'milk', servings: 0.5}, kept)).toMatchObject({portion: '100 ml', kcal: 49, proteinG: 3.5});
    expect(foodFor({foodId: 'cube', servings: 2}, kept)).toMatchObject({portion: '2 × 1 cube', kcal: 40});
    expect(foodFor({foodId: 'oats', portionG: 40}, kept)).toEqual(oats);
    expect(foodFor({foodId: 'gone', servings: 1}, kept)).toBeUndefined();
  });

  it('says how much there is to change, when it is something that can be', () => {
    expect(amountOf({foodId: 'oats', portionG: 60}, kept)).toEqual({value: 60, unit: 'g'});
    expect(amountOf({foodId: 'milk', servings: 0.5}, kept)).toEqual({value: 100, unit: 'ml'});
    expect(amountOf({foodId: 'cube', servings: 1}, kept)).toBeUndefined();
    expect(withItem(breakfast.items, 'milk', 50, kept)[1]).toEqual({foodId: 'milk', servings: 0.25});
    expect(withItem(breakfast.items, 'oats', 50, kept)[0]).toEqual({foodId: 'oats', portionG: 50});
  });
});

describe('a saved meal', () => {
  it('adds up the foods as they are now', () => {
    expect(mealFrom(breakfast, kept)).toMatchObject({name: 'Usual breakfast', kcal: 250, proteinG: 12, carbsG: 37, fatG: 6});
    const corrected = [{...oats, kcal: 150}, milk, cube];
    expect(mealFrom(breakfast, corrected).kcal).toBe(248);
  });

  it('leaves out a food that is missing rather than failing', () => {
    expect(mealFrom(breakfast, [milk]).foods.map(f => f.id)).toEqual(['milk']);
  });

  it('knows which meals use a food, and what is left without it', () => {
    const just: SavedMeal = {id: 'j', name: 'Just oats', items: [{foodId: 'oats', portionG: 40}]};
    expect(usedBy([breakfast, just], 'oats').map(m => m.id)).toEqual(['m', 'j']);
    expect(withoutFood([breakfast, just], 'oats')).toEqual([{...breakfast, items: [{foodId: 'milk', servings: 1}]}]);
    expect(removalNote([breakfast, just], 'oats')).toBe(
      'Usual breakfast keeps 1 other food.\nJust oats has nothing else in it, so that meal is deleted too.');
    expect(removalNote([breakfast], 'cube')).toBeUndefined();
  });
});

describe('a food that has been corrected since it was eaten', () => {
  it('is offered with the new numbers, at the amount last had', () => {
    const now = [{...oats, kcal: 100}];
    expect(follow({...at(oats, '80 g', 80, 304), logged: 3}, now)).toMatchObject({portion: '80 g', kcal: 200, logged: 3});
    expect(follow(milk, now)).toBe(milk);
  });
});

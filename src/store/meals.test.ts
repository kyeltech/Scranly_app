import {isMeal} from './meals';
import {memoryFoods, memoryMeals} from './memory';
import {food} from '../domain/food';

const meal = {id: 'm', name: 'Usual breakfast', items: [{foodId: 'oats', portionG: 40}]};
const oats = food({id: 'oats', name: 'Oats', portion: '40 g', kcal: 152, proteinG: 5, carbsG: 27, fatG: 3});

describe('saved meals, kept', () => {
  it('gives back what was written, and not the same object', async () => {
    const store = memoryMeals();
    await store.write([meal]);
    const [read] = await store.read();
    expect(read).toEqual(meal);
    read.items[0].portionG = 1;
    expect((await store.read())[0].items[0].portionG).toBe(40);
  });

  it('knows a usable meal from a damaged one', () => {
    expect(isMeal(meal)).toBe(true);
    expect(isMeal({...meal, items: [{foodId: 'cube', servings: 1}]})).toBe(true);
    for (const bad of [null, {}, {...meal, name: ' '}, {...meal, items: []}, {...meal, items: [{foodId: 'x'}]},
      {...meal, items: [{foodId: 'x', portionG: 0}]}, {...meal, items: 'no'}]) {
      expect(isMeal(bad)).toBe(false);
    }
  });
});

describe('foods, changed and removed', () => {
  it('adds several at once, corrects one in place and takes one out', async () => {
    const store = memoryFoods();
    await store.addAll([oats, {...oats, id: 'b'}]);
    await store.update({...oats, kcal: 150});
    expect((await store.read()).map(f => [f.id, f.kcal])).toEqual([['oats', 150], ['b', 152]]);
    await store.remove('oats');
    expect((await store.read()).map(f => f.id)).toEqual(['b']);
  });

  it('refuses to correct one that has gone', async () => {
    await expect(memoryFoods().update(oats)).rejects.toThrow(/no longer/);
  });
});

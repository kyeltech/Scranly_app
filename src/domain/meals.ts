import {food} from './food';
import type {FoodItem} from './food';
import {measureOf} from './logged';
import type {Measure} from './logged';
import {scaleTo} from './portion';

/**
 * Saved meals (ADR-0014).
 *
 * A meal is a name and a list of links, and holds no numbers. They are read
 * from the foods each time, which is what makes correcting a food correct every
 * meal it is in.
 */

export type SavedMealItem = {
  foodId: string;
  /** Used when the food's weight is known. */
  portionG?: number;
  /** Used when it is not: 1 stock cube, or half of a 200 ml glass. */
  servings?: number;
};

export type SavedMeal = {id: string; name: string; items: SavedMealItem[]};

/** A saved meal with its foods looked up and added together. */
export type MealFoods = {
  id: string;
  name: string;
  foods: FoodItem[];
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
};

const find = (id: string, foods: FoodItem[]) => foods.find(f => f.id === id);

/** A link to `base`, at the amount `picked` came in. */
function itemFor(picked: FoodItem, base: FoodItem): SavedMealItem {
  const now = measureOf(picked);
  const one = measureOf(base);
  if (now === undefined || one === undefined || now.unit !== one.unit) {
    return {foodId: base.id, servings: 1};
  }
  return itemAt(base, now.value);
}

function itemAt(base: FoodItem, value: number): SavedMealItem {
  const one = measureOf(base);
  return one?.unit === 'ml'
    ? {foodId: base.id, servings: value / one.value}
    : {foodId: base.id, portionG: value};
}

/** The same amounts of the same food, as one. */
const together = (a: SavedMealItem, b: SavedMealItem): SavedMealItem =>
  a.portionG !== undefined && b.portionG !== undefined
    ? {foodId: a.foodId, portionG: a.portionG + b.portionG}
    : {foodId: a.foodId, servings: (a.servings ?? 1) + (b.servings ?? 1)};

/**
 * Picked or logged foods as links, and the ones the phone does not keep yet.
 * A food there twice is one line at both amounts: a meal lists what is in it.
 */
export function itemsFrom(
  picked: FoodItem[],
  kept: FoodItem[],
): {items: SavedMealItem[]; extra: FoodItem[]} {
  const items: SavedMealItem[] = [];
  const extra: FoodItem[] = [];
  for (const one of picked) {
    let base = find(one.id, kept) ?? find(one.id, extra);
    if (base === undefined) {
      // How often it was logged is the diary's to say, not the food's.
      base = {...one, logged: undefined, yours: undefined};
      extra.push(base);
    }
    const item = itemFor(one, base);
    const at = items.findIndex(i => i.foodId === item.foodId);
    if (at === -1) {
      items.push(item);
    } else {
      items[at] = together(items[at], item);
    }
  }
  return {items, extra};
}

/** Two decimals at most, and none where it is whole. */
const short = (n: number) => String(Math.round(n * 100) / 100);

/** The food an item links to, at the item's amount. */
export function foodFor(item: SavedMealItem, foods: FoodItem[]): FoodItem | undefined {
  const base = find(item.foodId, foods);
  if (base === undefined) {
    return undefined;
  }
  const one = measureOf(base);
  if (item.portionG !== undefined) {
    // As it stands where the amount is its own: '1 medium, 118 g' says more.
    return one?.unit === 'g' && one.value === item.portionG
      ? base
      : (scaleTo(base, item.portionG) ?? base);
  }
  const times = item.servings ?? 1;
  if (times === 1) {
    return base;
  }
  return food({
    ...base,
    portion: one?.unit === 'ml' ? `${short(one.value * times)} ml` : `${short(times)} × ${base.portion}`,
    portionG: one?.unit === 'g' ? one.value * times : undefined,
    kcal: Math.round(base.kcal * times),
    proteinG: base.proteinG * times,
    carbsG: base.carbsG * times,
    fatG: base.fatG * times,
    fibreG: base.fibreG === undefined ? undefined : base.fibreG * times,
    more: undefined,
  });
}

/** How much of it, when that is a thing that can be changed. */
export function amountOf(item: SavedMealItem, foods: FoodItem[]): Measure | undefined {
  const at = foodFor(item, foods);
  return at && measureOf(at);
}

/** The items with one of them at another amount. */
export function withItem(
  items: SavedMealItem[],
  foodId: string,
  value: number,
  foods: FoodItem[],
): SavedMealItem[] {
  const base = find(foodId, foods);
  return base === undefined || !(value > 0)
    ? items
    : items.map(item => (item.foodId === foodId ? itemAt(base, value) : item));
}

/** The meal as it stands today. A food that is missing is left out, not guessed at. */
export function mealFrom(meal: SavedMeal, foods: FoodItem[]): MealFoods {
  const found = meal.items
    .map(item => foodFor(item, foods))
    .filter((f): f is FoodItem => f !== undefined);
  const sum = (of: (f: FoodItem) => number) => found.reduce((total, f) => total + of(f), 0);
  return {
    id: meal.id,
    name: meal.name,
    foods: found,
    kcal: sum(f => f.kcal),
    proteinG: sum(f => f.proteinG),
    carbsG: sum(f => f.carbsG),
    fatG: sum(f => f.fatG),
  };
}

export const usedBy = (meals: SavedMeal[], foodId: string): SavedMeal[] =>
  meals.filter(meal => meal.items.some(item => item.foodId === foodId));

/** The meals once a food has gone. One with nothing left in it goes too. */
export function withoutFood(meals: SavedMeal[], foodId: string): SavedMeal[] {
  return meals
    .map(meal => ({...meal, items: meal.items.filter(item => item.foodId !== foodId)}))
    .filter(meal => meal.items.length > 0);
}

/** What removing a food does to the meals it is in, a line for each. */
export function removalNote(meals: SavedMeal[], foodId: string): string | undefined {
  const used = usedBy(meals, foodId);
  return used.length === 0
    ? undefined
    : used
        .map(({name, items}) => {
          const left = items.length - 1;
          return left === 0
            ? `${name} has nothing else in it, so that meal is deleted too.`
            : `${name} keeps ${left} other ${left === 1 ? 'food' : 'foods'}.`;
        })
        .join('\n');
}

/**
 * A food from the diary or a list, with today's numbers where the phone keeps
 * the food. The diary has what it said on the day, and logging that again would
 * bring back a mistake somebody has since corrected.
 */
export function follow(listed: FoodItem, kept: FoodItem[]): FoodItem {
  const base = find(listed.id, kept);
  if (base === undefined) {
    return listed;
  }
  const now = foodFor(itemFor(listed, base), kept) ?? base;
  return {...now, yours: listed.yours ?? now.yours, logged: listed.logged};
}

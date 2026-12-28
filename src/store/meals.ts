import type {SavedMeal, SavedMealItem} from '../domain/meals';

/**
 * The saved meals.
 *
 * Written whole. There are a dozen of them at most, and removing one food can
 * change several, which has to happen all together or not at all.
 */
export type MealStore = {
  read: () => Promise<SavedMeal[]>;
  write: (meals: SavedMeal[]) => Promise<void>;
  peek?: () => SavedMeal[] | undefined;
};

const positive = (n: unknown) => typeof n === 'number' && Number.isFinite(n) && n > 0;

function isItem(value: unknown): value is SavedMealItem {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const i = value as Partial<SavedMealItem>;
  return typeof i.foodId === 'string' && (positive(i.portionG) || positive(i.servings));
}

/** Whether a value read back out is a meal that can be logged. */
export function isMeal(value: unknown): value is SavedMeal {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const m = value as Partial<SavedMeal>;
  return (
    typeof m.id === 'string' &&
    typeof m.name === 'string' &&
    m.name.trim() !== '' &&
    Array.isArray(m.items) &&
    m.items.length > 0 &&
    m.items.every(isItem)
  );
}

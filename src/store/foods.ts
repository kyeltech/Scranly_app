import type {FoodItem} from '../domain/food';

/**
 * The foods kept on the phone: the ones this person created, which are marked
 * `mine`, and any other that a saved meal links to.
 *
 * Third store, same seam as the other two. Separate from the diary because a
 * food and a meal are different things: creating a food once should make it
 * available forever, while logging it is a thing that happened on a day.
 */
export type FoodStore = {
  read: () => Promise<FoodItem[]>;
  add: (item: FoodItem) => Promise<void>;
  /** Several in one write. */
  addAll: (items: FoodItem[]) => Promise<void>;
  /** Correct one, where it stands. Rejects when it is no longer there. */
  update: (item: FoodItem) => Promise<void>;
  remove: (id: string) => Promise<void>;
  peek?: () => FoodItem[] | undefined;
};

/** The foods with one swapped, for every store to share. */
export function corrected(foods: FoodItem[], item: FoodItem): FoodItem[] {
  if (!foods.some(f => f.id === item.id)) {
    throw new Error('That food is no longer kept');
  }
  return foods.map(f => (f.id === item.id ? item : f));
}

/** Whether a value read back out is a food that can be logged. */
export function isFood(value: unknown): value is FoodItem {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const f = value as Partial<FoodItem>;
  return (
    typeof f.id === 'string' &&
    typeof f.name === 'string' &&
    typeof f.portion === 'string' &&
    typeof f.kcal === 'number' &&
    typeof f.proteinG === 'number' &&
    typeof f.carbsG === 'number' &&
    typeof f.fatG === 'number' &&
    typeof f.meta === 'string'
  );
}

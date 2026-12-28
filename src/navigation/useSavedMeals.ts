import {useEffect, useState} from 'react';
import {usedBy, withoutFood} from '../domain/meals';
import type {SavedMeal, SavedMealItem} from '../domain/meals';
import type {FoodItem} from '../domain/food';
import type {FoodStore} from '../store/foods';
import type {MealStore} from '../store/meals';

/** A meal being made or changed. Nothing is saved until the form says so. */
export type Draft = {
  /** Absent on a new one. */
  id?: string;
  name: string;
  items: SavedMealItem[];
  /** Foods picked for it that the phone does not keep yet. */
  extra: FoodItem[];
};

/**
 * The kept foods and the saved meals, read once and held here.
 *
 * Together because each needs the other: a meal has no numbers without its
 * foods, and a food cannot go without asking which meals it leaves.
 *
 * The store is written first and the screen follows, so what is on screen is
 * what is on disk. Every one of these rejects when it could not be saved.
 */
export function useSavedMeals(foodStore: FoodStore, mealStore: MealStore) {
  const [foods, setFoods] = useState<FoodItem[]>(() => foodStore.peek?.() ?? []);
  const [meals, setMeals] = useState<SavedMeal[]>(() => mealStore.peek?.() ?? []);

  useEffect(() => {
    let live = true;
    foodStore
      .read()
      .catch(() => [])
      .then(read => {
        if (live) {
          setFoods(read);
        }
      });
    mealStore
      .read()
      .catch(() => [])
      .then(read => {
        if (live) {
          setMeals(read);
        }
      });
    return () => {
      live = false;
    };
  }, [foodStore, mealStore]);

  const write = async (next: SavedMeal[]) => {
    await mealStore.write(next);
    setMeals(next);
  };

  return {
    /** Every food kept, whoever made it. */
    foods,
    /** The ones typed in here, which is what 'your foods' means on a screen. */
    created: foods.filter(f => f.mine),
    meals,

    /** Straight onto the screen: it is about to be logged, and must be there. */
    keep: (food: FoodItem) => {
      setFoods(current => [...current, food]);
      return foodStore.add(food);
    },

    save: async (draft: Draft): Promise<SavedMeal> => {
      // Foods first. If the meal then fails there is an unused food, which
      // nobody sees; the other way round is a meal with a hole in it.
      const missing = draft.extra.filter(
        f => !foods.some(k => k.id === f.id) && draft.items.some(i => i.foodId === f.id),
      );
      if (missing.length > 0) {
        await foodStore.addAll(missing);
        setFoods(current => [...current, ...missing]);
      }
      const meal: SavedMeal = {
        id: draft.id ?? `meal-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: draft.name.trim(),
        items: draft.items,
      };
      await write(
        meals.some(m => m.id === meal.id)
          ? meals.map(m => (m.id === meal.id ? meal : m))
          : [...meals, meal],
      );
      return meal;
    },

    remove: (id: string) => write(meals.filter(m => m.id !== id)),

    correct: async (food: FoodItem) => {
      await foodStore.update(food);
      setFoods(current => current.map(f => (f.id === food.id ? food : f)));
    },

    /** Out of the meals first, so no meal is left linking to nothing. */
    removeFood: async (id: string) => {
      if (usedBy(meals, id).length > 0) {
        await write(withoutFood(meals, id));
      }
      await foodStore.remove(id);
      setFoods(current => current.filter(f => f.id !== id));
    },
  };
}

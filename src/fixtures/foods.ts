export type {FoodItem} from '../domain/food';
import {food} from '../domain/food';
import type {FoodItem} from '../domain/food';
export {food};

/**
 * Foods most kitchens have. Found by searching, and never listed as anybody's:
 * these were once shown as 'EATEN THIS WEEK' to somebody who had eaten nothing.
 */
export const commonFoods: FoodItem[] = [
  food({id: 'oats', name: 'Porridge oats', brand: 'Quaker', portion: '40 g', proteinG: 5, carbsG: 27, fatG: 3, kcal: 152}),
  food({id: 'milk', name: 'Semi-skimmed milk', brand: 'Tesco', portion: '200 ml', proteinG: 7, carbsG: 10, fatG: 3, kcal: 98}),
  food({id: 'thigh', name: 'Chicken thigh, grilled', portion: '165 g', proteinG: 42, carbsG: 0, fatG: 12, kcal: 287}),
  food({id: 'rice', name: 'Basmati rice, cooked', brand: 'Tilda', portion: '220 g', proteinG: 6, carbsG: 62, fatG: 1, kcal: 286}),
  food({id: 'yoghurt', name: 'Greek yoghurt, 0%', brand: 'Fage', portion: '170 g', proteinG: 17, carbsG: 6, fatG: 0, kcal: 97}),
  food({id: 'banana', name: 'Banana', portion: '1 medium, 118 g', proteinG: 1, carbsG: 27, fatG: 0, kcal: 105}),
  food({id: 'pb', name: 'Peanut butter, smooth', brand: 'Meridian', portion: '20 g', proteinG: 6, carbsG: 3, fatG: 10, kcal: 122}),
  food({id: 'avocado', name: 'Avocado', portion: '70 g', proteinG: 1, carbsG: 6, fatG: 10, kcal: 114}),
];

/** The database beyond your own foods. Searched only when you type. */
export const libraryFoods: FoodItem[] = [
  food({id: 'breast', name: 'Chicken breast, grilled', portion: '100 g', proteinG: 31, carbsG: 0, fatG: 4, kcal: 165}),
  food({id: 'thigh-raw', name: 'Chicken thigh, raw', portion: '100 g', proteinG: 18, carbsG: 0, fatG: 15, kcal: 209}),
  food({id: 'tikka', name: 'Chicken tikka masala', brand: 'Tesco', portion: '400 g', proteinG: 32, carbsG: 38, fatG: 26, kcal: 528}),
  food({id: 'roast', name: 'Roast chicken, skin on', portion: '100 g', proteinG: 27, carbsG: 0, fatG: 12, kcal: 220}),
  food({id: 'stock', name: 'Chicken stock cube', brand: 'Knorr', portion: '1 cube', proteinG: 1, carbsG: 2, fatG: 1, kcal: 20}),
];

/** The foods that come with the app, searched by name. Works with no connection. */
export function searchFoods(query: string): FoodItem[] {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return [];
  }
  return [...commonFoods, ...libraryFoods].filter(f => f.name.toLowerCase().includes(needle));
}

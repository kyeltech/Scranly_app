import {commonFoods, food} from './foods';

/**
 * `meta` is the line under a food's name. It used to be typed out by hand with
 * the macros written into the string, which meant the numbers existed only as
 * display text — nothing could add them up, and the diary needs to.
 *
 * So the fields are the truth and `meta` is built from them. These hold that.
 */
describe('how a food describes itself', () => {
  it('names the brand, the portion and the macros', () => {
    const oats = food({
      id: 'oats',
      name: 'Porridge oats',
      brand: 'Quaker',
      portion: '40 g',
      kcal: 152,
      proteinG: 5,
      carbsG: 27,
      fatG: 3,
    });

    expect(oats.meta).toBe('Quaker · 40 g · P 5 C 27 F 3');
  });

  it('does not print the dust a scanned portion leaves behind', () => {
    const scanned = food({
      id: 'x', name: 'Cheddar', portion: '45 g', kcal: 187, proteinG: 11.417788461538462, carbsG: 0.045, fatG: 15.7,
    });

    expect(scanned.meta).toBe('45 g · P 11.4 C 0 F 15.7');
    // The number itself is untouched; the diary adds up the true one.
    expect(scanned.proteinG).toBe(11.417788461538462);
  });

  it('leaves the brand out when the food has none', () => {
    const avocado = food({
      id: 'avocado',
      name: 'Avocado',
      portion: '70 g',
      kcal: 114,
      proteinG: 1,
      carbsG: 6,
      fatG: 10,
    });

    expect(avocado.meta).toBe('70 g · P 1 C 6 F 10');
  });

  it('keeps the macros on every food, so a logged one can be added up', () => {
    for (const f of commonFoods) {
      expect(typeof f.proteinG).toBe('number');
      expect(typeof f.carbsG).toBe('number');
      expect(typeof f.fatG).toBe('number');
      expect(f.portion).toBeTruthy();
    }
  });
});

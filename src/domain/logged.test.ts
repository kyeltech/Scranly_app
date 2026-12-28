import {foodOf} from './history';
import {amountsFor, measureOf, withAmount} from './logged';
import type {DiaryEntry} from './diary';

const oats: DiaryEntry = {
  id: 'e1',
  date: '2026-09-16',
  foodId: 'oats',
  name: 'Porridge oats',
  brand: 'Quaker',
  portion: '40 g',
  portionG: 40,
  kcal: 152,
  proteinG: 5,
  carbsG: 27,
  fatG: 3,
  fibreG: 4,
  meal: 'Breakfast',
};

describe('what an entry measures', () => {
  it('is the weight it was logged with', () => {
    expect(measureOf(oats)).toEqual({value: 40, unit: 'g'});
  });

  it('reads the label on an entry logged before weights were kept', () => {
    expect(measureOf({...oats, portionG: undefined})).toEqual({value: 40, unit: 'g'});
    expect(measureOf({...oats, portionG: undefined, portion: '1 medium, 118 g'})).toEqual({value: 118, unit: 'g'});
  });

  it('keeps millilitres as millilitres, because 200 ml of milk is not 200 g', () => {
    expect(measureOf({...oats, portionG: undefined, portion: '200 ml'})).toEqual({value: 200, unit: 'ml'});
  });

  it('is nothing when the label never said', () => {
    expect(measureOf({...oats, portionG: undefined, portion: '1 cube'})).toBeUndefined();
  });
});

describe('the same entry at another amount', () => {
  it('moves every number by the same share', () => {
    expect(withAmount(oats, 60)).toEqual({
      ...oats, portion: '60 g', portionG: 60, kcal: 228, proteinG: 7.5, carbsG: 40.5, fatG: 4.5, fibreG: 6,
    });
  });

  it('is still the same entry, on the same day, in the same meal', () => {
    expect(withAmount(oats, 60)).toMatchObject({id: 'e1', date: '2026-09-16', meal: 'Breakfast'});
  });

  it('leaves fibre unknown when it was unknown', () => {
    expect(withAmount({...oats, fibreG: undefined}, 60)?.fibreG).toBeUndefined();
  });

  it('writes millilitres back as millilitres, and claims no weight', () => {
    const milk = {...oats, portion: '200 ml', portionG: undefined, kcal: 98};
    expect(withAmount(milk, 300)).toMatchObject({portion: '300 ml', kcal: 147, portionG: undefined});
  });

  it('is refused where it cannot be known, and for no amount at all', () => {
    expect(withAmount({...oats, portion: '1 cube', portionG: undefined}, 60)).toBeUndefined();
    expect(withAmount(oats, 0)).toBeUndefined();
  });

  it('hands the entry back untouched when the amount has not moved', () => {
    const banana = {...oats, portion: '1 medium, 118 g', portionG: 118};
    expect(withAmount(banana, 118)).toBe(banana);
  });
});

describe('the amounts offered', () => {
  it('are built round the one that was logged', () => {
    expect(amountsFor(40)).toEqual([20, 40, 60, 80, 100]);
  });

  it('never offer nothing, or the same amount twice', () => {
    expect(amountsFor(1)).toEqual([1, 2, 3]);
  });
});

describe('the rest of the panel, on something already logged', () => {
  const nuts: DiaryEntry = {
    id: 'n', date: '2026-12-28', name: 'Cashews', portion: '100 g', portionG: 100,
    kcal: 618, proteinG: 20.1, carbsG: 15.5, fatG: 51.1, fibreG: 4,
    more: {sugarsG: 6, satFatG: 9.2, saltG: 0.75}, meal: 'Lunch',
  };

  it('moves with the amount, and leaves what was never stated unsaid', () => {
    expect(withAmount(nuts, 50)?.more).toEqual({sugarsG: 3, satFatG: 4.6, saltG: 0.375});
    expect(withAmount({...nuts, more: undefined}, 50)?.more).toBeUndefined();
  });

  it('comes back with the food when it is eaten again', () => {
    expect(foodOf(nuts).more).toEqual(nuts.more);
  });
});

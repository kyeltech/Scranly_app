import {asForm, blanksIn, blanksNote, macrosComeTo, quickFrom} from './quick';
import type {QuickForm} from './quick';

const form = (over: Partial<QuickForm> = {}): QuickForm => ({
  kcal: '250', proteinG: '10', carbsG: '30', fatG: '10', name: 'Lunch out', ...over,
});

describe('a quick add', () => {
  it('is an entry with numbers and no food behind it', () => {
    expect(quickFrom(form())).toEqual({
      kind: 'quick', name: 'Lunch out', portion: 'Quick add',
      kcal: 250, proteinG: 10, carbsG: 30, fatG: 10,
    });
  });

  it('is called Quick add when nobody named it, and does not say so twice', () => {
    expect(quickFrom(form({name: '  '}))).toMatchObject({name: 'Quick add', portion: ''});
  });

  it('needs every number, and takes a typed 0 as one', () => {
    expect(quickFrom(form({carbsG: ''}))).toBeUndefined();
    expect(quickFrom(form({kcal: ''}))).toBeUndefined();
    expect(quickFrom(form({carbsG: '0'}))).toMatchObject({carbsG: 0});
  });

  it('reads a decimal comma, and refuses what is not a number', () => {
    expect(quickFrom(form({fatG: '7,5', kcal: '250.4'}))).toMatchObject({fatG: 7.5, kcal: 250});
    expect(quickFrom(form({fatG: '-3'}))).toBeUndefined();
    expect(quickFrom(form({fatG: '.'}))).toBeUndefined();
    expect(quickFrom(form({fatG: '1.2.3'}))).toBeUndefined();
  });

  it('opens again as it was typed, with no made-up name', () => {
    const entry = {id: 'q', date: '2026-09-16', meal: 'Lunch' as const};
    expect(asForm({...entry, ...quickFrom(form())!})).toEqual(form());
    expect(asForm({...entry, ...quickFrom(form({name: ''}))!})).toEqual(form({name: ''}));
  });
});

describe('what is still blank', () => {
  it('is named, in words', () => {
    expect(blanksNote(blanksIn(form({carbsG: '', fatG: ''})))).toBe(
      'Carbs and fat are still blank. Type 0 if there is none.');
    expect(blanksNote(blanksIn(form({fatG: ''})))).toBe('Fat is still blank. Type 0 if there is none.');
    expect(blanksNote(blanksIn(form({carbsG: ''})))).toBe('Carbs are still blank. Type 0 if there are none.');
    expect(blanksNote(blanksIn(form({proteinG: '', carbsG: '', fatG: ''})))).toBe(
      'Protein, carbs and fat are still blank. Type 0 if there is none.');
  });

  it('does not suggest 0 for the calories', () => {
    expect(blanksNote(blanksIn(form({kcal: ''})))).toBe('Calories are still blank.');
  });

  it('says nothing when nothing is', () => {
    expect(blanksNote(blanksIn(form()))).toBeUndefined();
  });
});

describe('macros that do not add up to the calories', () => {
  it('says what they do come to', () => {
    expect(macrosComeTo(form({proteinG: '20', carbsG: '40', fatG: '20'}))).toBe(420);
  });

  it('lets rounding on a label go', () => {
    expect(macrosComeTo(form())).toBeUndefined();
    expect(macrosComeTo(form({kcal: '265'}))).toBeUndefined();
    expect(macrosComeTo(form({kcal: '5', proteinG: '0', carbsG: '3', fatG: '0'}))).toBeUndefined();
  });

  it('waits until there is something to compare', () => {
    expect(macrosComeTo(form({fatG: ''}))).toBeUndefined();
  });
});

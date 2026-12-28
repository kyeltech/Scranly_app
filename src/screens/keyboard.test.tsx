import React from 'react';
import {Keyboard, Platform, ScrollView, StyleSheet, TextInput} from 'react-native';
import {act, fireEvent, render, screen} from '@testing-library/react-native';
import AboutYou from './AboutYou';
import AddFood from './AddFood';
import CreateFood from './CreateFood';
import EditFood from './EditFood';
import Feedback from './Feedback';
import Goal from './Goal';
import MealForm from './MealForm';
import PortionEdit from './PortionEdit';
import QuickAdd from './QuickAdd';
import type {MealFoods} from '../domain/meals';
import {commonFoods} from '../fixtures/foods';
import {kyel} from '../fixtures/profile';

/**
 * Typing on every screen that can be typed on, with the keyboard up.
 *
 * On Android the keyboard used to open over the bottom of the screen, and the
 * guard here never noticed: it checked for a prop that only iPhone reads. So
 * these open a keyboard, on both, and measure what moved.
 */

const WINDOW = 852;
const KEYBOARD = 300;

type Told = (event?: object) => void;
let told: Record<string, Told[]>;

beforeEach(() => {
  told = {};
  jest.spyOn(Keyboard, 'addListener').mockImplementation((name, tell) => {
    (told[name] ??= []).push(tell as Told);
    return {
      remove: () => {
        told[name] = told[name].filter(one => one !== tell);
      },
    } as unknown as ReturnType<typeof Keyboard.addListener>;
  });
});

afterEach(() => {
  jest.restoreAllMocks();
});

const tell = (moment: 'Show' | 'Hide') =>
  act(async () => {
    const name = Platform.OS === 'ios' ? `keyboardWill${moment}` : `keyboardDid${moment}`;
    const event = {duration: 0, endCoordinates: {screenY: WINDOW - KEYBOARD, height: KEYBOARD}};
    (told[name] ?? []).forEach(one => one(event));
  });

const raised = () =>
  StyleSheet.flatten(screen.getByTestId('keyboard-lift').props.style).paddingBottom ?? 0;

const measured = () =>
  act(async () => {
    fireEvent(screen.getByTestId('keyboard-lift'), 'layout', {
      persist: () => {},
      nativeEvent: {layout: {x: 0, y: 0, width: 393, height: WINDOW}},
    });
  });

const noMeal: MealFoods = {id: 'm', name: '', foods: [], kcal: 0, proteinG: 0, carbsG: 0, fatG: 0};

const screens: [string, React.ReactElement][] = [
  ['About you', <AboutYou profile={kyel} />],
  ['Goal', <Goal profile={kyel} />],
  ['Add food', <AddFood />],
  ['Create a food', <CreateFood />],
  ['Edit food', <EditFood food={commonFoods[0]} logged={0} uses={0} />],
  ['Make a meal', <MealForm meal={noMeal} isNew fixed={[]} />],
  ['Feedback', <Feedback />],
  ['Quick add', <QuickAdd meal="Lunch" />],
  ['The portion sheet', <PortionEdit guessG={150} />],
];

describe.each(['ios', 'android'] as const)('with the keyboard up on %s', os => {
  beforeEach(() => {
    jest.replaceProperty(Platform, 'OS', os);
  });

  it.each(screens)('%s moves up by the height of it, and back down', async (_name, element) => {
    await render(element);
    await measured();
    expect(raised()).toBe(0);

    await tell('Show');
    expect(raised()).toBe(KEYBOARD);

    await tell('Hide');
    expect(raised()).toBe(0);
  });
});

describe('a form with the keyboard up', () => {
  const forms = screens.filter(([name]) => !['Add food', 'The portion sheet'].includes(name));

  it.each(forms)('%s keeps a tap meant for another field', async (_name, element) => {
    await render(element);
    // Without it the first tap is spent closing the keyboard, and reads as the
    // field not responding.
    expect(screen.getByTestId('form-scroll').props.keyboardShouldPersistTaps).toBe('handled');
  });

  it.each(forms)('%s brings the box being typed in back into view', async (_name, element) => {
    // Jest's scroll view has these on its prototype, with nothing behind them.
    const page = (ScrollView as unknown as {prototype: Record<string, jest.Mock>}).prototype;
    jest.spyOn(page, 'getInnerViewRef').mockReturnValue({});
    const scrollTo = jest.spyOn(page, 'scrollTo').mockReturnValue(undefined).mockClear();
    await render(element);
    const measureLayout = jest.fn((_in: unknown, ok: (...at: number[]) => void) => ok(20, 700, 300, 50));
    jest
      .spyOn(TextInput.State, 'currentlyFocusedInput')
      .mockReturnValue({measureLayout} as unknown as ReturnType<
        typeof TextInput.State.currentlyFocusedInput
      >);
    const box = (height: number) =>
      act(async () => {
        fireEvent(screen.getByTestId('form-scroll'), 'layout', {
          nativeEvent: {layout: {x: 0, y: 0, width: 393, height}},
        });
      });

    await box(700);
    expect(scrollTo).not.toHaveBeenCalled();
    await box(400);
    // Its foot, at 750, is in the 400 that are left.
    expect(scrollTo).toHaveBeenCalledTimes(1);
    const {y} = scrollTo.mock.calls[0][0] as {y: number};
    expect(y).toBeGreaterThan(750 - 400);
    expect(y).toBeLessThan(700);
  });
});

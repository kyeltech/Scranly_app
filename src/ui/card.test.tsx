import React from 'react';
import {Dimensions, Keyboard, Platform, StyleSheet} from 'react-native';
import * as safeArea from 'react-native-safe-area-context';
import {act, fireEvent, render, screen} from '@testing-library/react-native';
import Card from './Card';
import Feedback from '../screens/Feedback';

/**
 * A screen iPhone opens as a card starts part-way down the window, and the
 * keyboard is measured from the top of the window. Send ended up that far
 * behind the keys: a tester's screenshot, 28 December 2026. Maestro cannot see
 * it, because Android opens the same screen full height.
 */
const window = Dimensions.get('window').height;
const DOWN = 62;
const KEYBOARD = 300;

let show: ((event: object) => void)[];

beforeEach(() => {
  show = [];
  jest.spyOn(Keyboard, 'addListener').mockImplementation((name, tell) => {
    if (/Show$/.test(name)) {
      show.push(tell as (event: object) => void);
    }
    return {remove: () => {}} as unknown as ReturnType<typeof Keyboard.addListener>;
  });
});

afterEach(() => jest.restoreAllMocks());

const raisedIn = async (height: number) => {
  jest
    .spyOn(safeArea, 'useSafeAreaFrame')
    .mockReturnValue({x: 0, y: 0, width: 393, height});
  await render(
    <Card>
      <Feedback />
    </Card>,
  );
  await act(async () => {
    fireEvent(screen.getByTestId('keyboard-lift'), 'layout', {
      persist: () => {},
      nativeEvent: {layout: {x: 0, y: 0, width: 393, height}},
    });
  });
  await act(async () => {
    show.forEach(tell =>
      tell({duration: 0, endCoordinates: {screenY: window - KEYBOARD, height: KEYBOARD}}),
    );
  });
  return StyleSheet.flatten(screen.getByTestId('keyboard-lift').props.style).paddingBottom;
};

it('lifts a card clear of the whole keyboard, not short by where the card starts', async () => {
  expect(await raisedIn(window - DOWN)).toBe(KEYBOARD);
});

it('adds nothing to a card that fills the window', async () => {
  expect(await raisedIn(window)).toBe(KEYBOARD);
});

it('takes no notice on Android, where the window and the page differ by the system bars', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  // The page is short of the window here, so it is lifted by that much less.
  expect(await raisedIn(window - 48)).toBe(KEYBOARD - 48);
});

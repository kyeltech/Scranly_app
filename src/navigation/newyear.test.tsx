import React from 'react';
import {AccessibilityInfo} from 'react-native';
import {act, fireEvent, render, screen, waitFor} from '@testing-library/react-native';
import Root from './Root';
import {memoryDiary, memoryStore} from '../store/memory';
import {kyel, kyelsGoal} from '../fixtures/profile';

const setUp = () => memoryStore({profile: kyel, goal: kyelsGoal});

const newYearsDay = new Date(2027, 0, 1, 8, 30);
const theFourth = new Date(2027, 0, 4, 8, 30);

/** Today, on a day of the test's choosing, with the phone's motion setting. */
const open = async (now: Date, diary = memoryDiary(), still = false) => {
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(still);
  const view = await render(
    <Root store={setUp()} diary={diary} now={now} initialRoute="Today" />,
  );
  await waitFor(() => expect(screen.queryByLabelText('Getting your day ready')).toBeNull());
  return view;
};

const logOne = async (search: string, name: string) => {
  await fireEvent.press(screen.getByText('Log food'));
  await fireEvent.changeText(screen.getByLabelText('Search foods and brands'), search);
  await fireEvent.press(screen.getByLabelText(`Add ${name}`));
  await fireEvent.press(screen.getByText('Add 1 item'));
  await act(async () => {});
};

const sparks = () => screen.queryByTestId('new-year-sparks', {includeHiddenElements: true});
const itsOver = () =>
  act(async () => {
    jest.advanceTimersByTime(3000);
  });

afterEach(() => jest.restoreAllMocks());

describe('the first thing logged in the new year', () => {
  it('gets sparks round the ring, and says it is the first', async () => {
    await open(newYearsDay);
    expect(sparks()).toBeNull();

    await logOne('oats', 'Porridge oats');

    expect(sparks()).toBeTruthy();
    expect(screen.getByText('First of 2027')).toBeTruthy();
  });

  it('gets them once: they end, and the second food has none', async () => {
    await open(newYearsDay);
    await logOne('oats', 'Porridge oats');
    await itsOver();
    expect(sparks()).toBeNull();

    await logOne('milk', 'Semi-skimmed milk');

    expect(sparks()).toBeNull();
    expect(screen.getAllByText('First of 2027')).toHaveLength(1);
  });

  it('does not set them off again when the app is next opened', async () => {
    const diary = memoryDiary();
    const view = await open(newYearsDay, diary);
    await logOne('oats', 'Porridge oats');
    await itsOver();
    await act(async () => {
      view.unmount();
    });

    await open(newYearsDay, diary);
    await act(async () => {});

    expect(sparks()).toBeNull();
    expect(screen.getByText('First of 2027')).toBeTruthy();
  });

  it('keeps still for somebody who asked their phone to', async () => {
    await open(newYearsDay, memoryDiary(), true);
    await logOne('oats', 'Porridge oats');

    expect(sparks()).toBeNull();
    expect(screen.getByText('First of 2027')).toBeTruthy();
  });

  it('is a food like any other from the 4th', async () => {
    await open(theFourth);
    await logOne('oats', 'Porridge oats');

    expect(sparks()).toBeNull();
    expect(screen.queryByText('First of 2027')).toBeNull();
  });
});

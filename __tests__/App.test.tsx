/**
 * @format
 */

import React from 'react';
import {AccessibilityInfo, Animated} from 'react-native';
import {act, render, screen} from '@testing-library/react-native';
import {mmkvStore} from '../src/store/mmkv';
import {timing} from '../src/theme';
import App from '../App';

/**
 * The mock's own controls, reached by require the way the OCR tests do: they
 * are not on the real module, and importing them would not type-check once the
 * package is installed.
 */
const mmkvMock = require('react-native-mmkv') as {
  __resetMmkv: () => void;
  __setMmkvNative: (present: boolean) => void;
  __setRaw: (key: string, value: string) => void;
  __getRaw: (key: string) => string;
  __setWriteError: (error: Error) => void;
};


beforeEach(() => {
  mmkvMock.__resetMmkv();
  // Re-open the storage so the process-level failure reflects this test, not
  // whatever the last one left behind.
  mmkvStore();
});

test('renders correctly', async () => {
  await render(<App />);
});

/**
 * Opening the app. A second screen used to follow the splash for a fixed 1.6
 * seconds, standing in for a read that MMKV answers at once.
 */
describe('opening the app', () => {
  afterEach(() => jest.restoreAllMocks());

  const welcome = () => screen.queryByText('Set up my targets');
  // By its mark: the welcome screen carries the same line under the name.
  const splash = () => screen.queryByTestId('splash-mark');

  it('goes straight from the splash to the app, with no wait in between', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);

    await render(<App />);
    await act(async () => {});

    // No timer has been run: whatever is on screen is there already.
    expect(welcome()).toBeTruthy();
    expect(screen.queryByText('Getting your day ready')).toBeNull();
    expect(splash()).toBeNull();
  });

  it('draws the app under the splash, so the fade has something to show', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false);
    const start = jest.fn();
    jest
      .spyOn(Animated, 'parallel')
      .mockReturnValue({start, stop: jest.fn(), reset: jest.fn()} as never);

    await render(<App />);
    await act(async () => {});
    expect(welcome()).toBeNull();

    await act(async () => {
      jest.advanceTimersByTime(timing.pullDelay);
    });
    expect(welcome()).toBeTruthy();
    expect(splash()).toBeTruthy();

    await act(async () => {
      start.mock.calls[0][0]({finished: true});
    });
    expect(welcome()).toBeTruthy();
    expect(splash()).toBeNull();
  });
});

/** On by the phone's date and off by it, with nothing to download in between. */
describe('opening the app at New Year', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
    jest.useFakeTimers();
  });

  const openAt = async (when: string) => {
    jest.setSystemTime(new Date(when));
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false);
    jest
      .spyOn(Animated, 'parallel')
      .mockReturnValue({start: jest.fn(), stop: jest.fn(), reset: jest.fn()} as never);
    await render(<App />);
    await act(async () => {});
  };

  it('greets people from New Year’s Eve', async () => {
    await openAt('2026-12-31T08:00:00');
    expect(screen.getByText('HAPPY NEW YEAR')).toBeTruthy();
  });

  it('is back to normal on the 4th, by itself', async () => {
    await openAt('2027-01-04T08:00:00');
    expect(screen.queryByText('HAPPY NEW YEAR')).toBeNull();
    expect(screen.getByText('ONE DAY AT A TIME')).toBeTruthy();
  });
});

/**
 * The silence that cost a build: MMKV failing to open meant setup on every
 * launch and nothing on screen to say why. In a dev build it says so.
 */
describe('when the setup store cannot open', () => {
  it('says so on screen, rather than quietly asking for setup again', async () => {
    mmkvMock.__setMmkvNative(false);
    mmkvStore();

    await render(<App />);

    expect(screen.getByText(/setup will not be remembered/i)).toBeTruthy();
    expect(screen.getByText(/not registered/)).toBeTruthy();
  });

  it('says nothing when the store opened', async () => {
    await render(<App />);

    expect(screen.queryByText(/setup will not be remembered/i)).toBeNull();
  });
});

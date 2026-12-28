import React from 'react';
import {fireEvent, render, screen, within} from '@testing-library/react-native';
import WeighIn from './WeighIn';
import WeightTrend from './WeightTrend';
import Settings from './Settings';
import {fourWeeks, todaysReading, yesterdaysReading} from '../fixtures/weight';

describe('Weigh-in', () => {
  it('gives the routine that makes a trend mean anything', async () => {
    await render(
      <WeighIn
        startKg={todaysReading}
        yesterdayKg={yesterdaysReading}
        averageKg={79.8}
        date="Fri 25 Sep"
      />,
    );

    expect(screen.getByText('79.6')).toBeTruthy();
    // The design titles this block rather than flagging it with an info icon:
    // it is how to weigh yourself, not a caveat about a number.
    expect(screen.getByText('WHY IT MATTERS')).toBeTruthy();
    expect(screen.getByText(/same time each day/)).toBeTruthy();
    expect(screen.getByText('Yesterday 79.5 · 7-day average 79.8')).toBeTruthy();
  });

  it('steps in tenths and saves what is on screen', async () => {
    const onSave = jest.fn();
    await render(
      <WeighIn
        startKg={todaysReading}
        yesterdayKg={yesterdaysReading}
        averageKg={79.8}
        date="Fri 25 Sep"
        onSave={onSave}
      />,
    );

    await fireEvent.press(screen.getByLabelText('Lower by 0.1 kg'));
    expect(screen.getByText('79.5')).toBeTruthy();

    await fireEvent.press(screen.getByText('Save 79.5 kg'));
    expect(onSave).toHaveBeenCalledWith(79.5);
  });
});

describe('Weight trend', () => {
  it('judges the goal on the average, and names both rates', async () => {
    await render(
      <WeightTrend
        readings={fourWeeks}
        goalKg={75}
        weeksRemaining={13}
        goalDate="24 November"
      />,
    );

    expect(screen.getByText('On track')).toBeTruthy();
    expect(screen.getByText(/the goal needs/)).toBeTruthy();
    expect(screen.getByText(/7-day average, so a heavy Sunday/)).toBeTruthy();
    // Every mark is named, so reading it never depends on telling colours apart.
    expect(screen.getByText('Daily')).toBeTruthy();
    expect(screen.getByText('7-day average')).toBeTruthy();
    expect(screen.getByText('On-pace line')).toBeTruthy();
  });

  it('has no verdict in the first week, and says why', async () => {
    await render(
      <WeightTrend
        readings={[{dayIndex: 0, kg: 82}]}
        goalKg={75}
        weeksRemaining={13}
        goalDate="24 November"
      />,
    );

    expect(screen.getByText('Too early to call')).toBeTruthy();
    expect(screen.getByText(/^One morning in\. Day to day this is water/)).toBeTruthy();
    // Nothing is known yet, so nothing may be claimed.
    expect(screen.queryByText('Behind the pace')).toBeNull();
    expect(screen.queryByText('On track')).toBeNull();
    expect(screen.queryByText(/kg a week|you reach/)).toBeNull();
    // Nor is there an average to name on the chart.
    expect(screen.queryByText('7-day average')).toBeNull();
  });

  it('shows the scales as they read in the first week, not an average of them', async () => {
    await render(
      <WeightTrend
        readings={[{dayIndex: 0, kg: 82}, {dayIndex: 1, kg: 81.7}]}
        goalKg={75}
        weeksRemaining={13}
        goalDate="24 November"
      />,
    );

    expect(screen.getByText(/^Two mornings in\./)).toBeTruthy();
    expect(screen.getByText('82.0 kg')).toBeTruthy();
    expect(screen.getByText('81.7 kg')).toBeTruthy();
    expect(screen.getByText('6.7 kg')).toBeTruthy();
    expect(screen.getByText('This week')).toBeTruthy();
  });

  it('draws the second morning beside the first, not at the far end of the pace line', async () => {
    // The line is four weeks long. Stretching two days across the same width put
    // the dot high above the end of it, which is a picture of being behind.
    await render(
      <WeightTrend
        readings={[{dayIndex: 0, kg: 82}, {dayIndex: 1, kg: 81.7}]}
        goalKg={75}
        weeksRemaining={13}
        goalDate="24 November"
      />,
    );

    const first = Number(screen.getByTestId('reading-0').props.cx);
    const second = Number(screen.getByTestId('reading-1').props.cx);
    expect(second).toBeGreaterThan(first);
    expect(second - first).toBeLessThan(20);
  });

  it('counts mornings and not weigh-ins, for somebody who stepped on twice', async () => {
    await render(
      <WeightTrend
        readings={Array.from({length: 9}, () => ({dayIndex: 0, kg: 82}))}
        goalKg={75}
        weeksRemaining={13}
        goalDate="24 November"
      />,
    );

    expect(screen.getByText(/^One morning in\./)).toBeTruthy();
  });

  it('says behind rather than flattering a pace that will miss', async () => {
    await render(
      <WeightTrend
        readings={fourWeeks}
        goalKg={75}
        weeksRemaining={4}
        goalDate="24 October"
      />,
    );

    expect(screen.getByText('Behind the pace')).toBeTruthy();
  });
});

describe('Settings', () => {
  /**
   * The switch is not built, so there is nothing to read the state off. What
   * the row still has to do is say why counting exercise is a bad default,
   * because that reasoning is the point of the row existing at all.
   */
  it('still says why exercise will not count, with no switch to set', async () => {
    await render(<Settings />);

    const row = screen.getByLabelText('Count exercise toward the budget');
    expect(within(row).getByText('SOON')).toBeTruthy();
    expect(screen.getByText(/eating it back usually wipes out the day/)).toBeTruthy();
  });

  it('names the absence of an upgrade screen, because nobody notices an absence', async () => {
    await render(<Settings />);
    expect(screen.getByText(/That is the whole business model/)).toBeTruthy();
  });
});

describe('Week by week on the trend screen', () => {
  it('lists the last four weeks with each week’s change', async () => {
    await render(
      <WeightTrend
        readings={fourWeeks}
        goalKg={75}
        weeksRemaining={13}
        goalDate="24 November"
      />,
    );

    expect(screen.getByText('WEEK BY WEEK')).toBeTruthy();
    expect(screen.getByText('This week')).toBeTruthy();
    expect(screen.getByText('Last week')).toBeTruthy();
    expect(screen.getByText('3 weeks ago')).toBeTruthy();
    // A dash, not a zero: there is no week behind the oldest one.
    expect(screen.getByText('—')).toBeTruthy();
  });
});

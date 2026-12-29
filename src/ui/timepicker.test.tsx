import React, {useState} from 'react';
import {act, fireEvent, render, screen} from '@testing-library/react-native';
import TimePicker from './TimePicker';

const now = new Date(2026, 8, 26, 7, 30);
const evening = new Date(2026, 8, 25, 20, 10);
const days = [new Date(2026, 8, 25), new Date(2026, 8, 26)];

/** Holds the value the way a sheet does, and keeps what it was told. */
function Held({tell}: {tell: (next: Date | undefined) => void}) {
  const [value, setValue] = useState(evening);
  return (
    <TimePicker
      value={value}
      days={days}
      now={now}
      onChange={next => {
        tell(next);
        if (next) {
          setValue(next);
        }
      }}
    />
  );
}

describe('the time picker', () => {
  it('runs on while a button is held, and stops when it is let go', async () => {
    await render(<Held tell={jest.fn()} />);
    const later = screen.getByLabelText('Five minutes later');
    await fireEvent(later, 'longPress');
    await act(async () => {
      jest.advanceTimersByTime(360);
    });
    expect(screen.getByLabelText('Edit time, 8:55pm')).toBeTruthy();
    await fireEvent(later, 'pressOut');
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
    expect(screen.getByLabelText('Edit time, 8:55pm')).toBeTruthy();
  });

  it('moves to another day and keeps the time', async () => {
    const tell = jest.fn();
    await render(<Held tell={tell} />);
    await fireEvent.press(screen.getByText('Today'));
    expect(tell).toHaveBeenLastCalledWith(new Date(2026, 8, 26, 20, 10));
  });

  it('goes back to the last whole time when it is closed on half of one', async () => {
    const tell = jest.fn();
    await render(<Held tell={tell} />);
    await fireEvent.press(screen.getByLabelText('Edit time, 8:10pm'));
    await fireEvent.changeText(screen.getByTestId('time-input'), '7:');
    expect(tell).toHaveBeenLastCalledWith(undefined);
    await fireEvent(screen.getByTestId('time-input'), 'blur');
    expect(tell).toHaveBeenLastCalledWith(evening);
    expect(screen.getByLabelText('Edit time, 8:10pm')).toBeTruthy();
  });
});

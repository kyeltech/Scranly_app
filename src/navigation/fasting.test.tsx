import React from 'react';
import {AppState} from 'react-native';
import {act, fireEvent, render, screen, waitFor, within} from '@testing-library/react-native';
import Root from './Root';
import {memoryDiary, memoryFasting, memoryStore} from '../store/memory';
import type {FastingStore} from '../store/fasting';
import type {Fast} from '../domain/fasting';
import {kyel, kyelsGoal} from '../fixtures/profile';

/** Saturday 26 September 2026. */
const at = (day: number, hour: number, minute = 0) => new Date(2026, 8, day, hour, minute);
const morning = at(26, 7, 30);
const fast = (id: string, start: Date, end?: Date, goalHours = 16): Fast => ({
  id,
  startedAt: start.toISOString(),
  endedAt: end?.toISOString(),
  goalHours,
});
const running = fast('now', at(25, 20, 10));
const friday = fast('fri', at(24, 20, 5), at(25, 12, 15));
const thursday = fast('thu', at(23, 21, 30), at(24, 11));
const on = {on: true, goalHours: 16, cautionReadOn: '2026-09-01'};

const open = (fasting: FastingStore, now: Date | undefined = morning, diary = memoryDiary()) =>
  render(
    <Root
      store={memoryStore({profile: kyel, goal: kyelsGoal})}
      diary={diary}
      fasting={fasting}
      now={now}
      initialRoute="Today"
    />,
  );
const press = (text: string) => fireEvent.press(screen.getByText(text));
const label = (text: string) => fireEvent.press(screen.getByLabelText(text));
const shows = (text: string | RegExp) =>
  waitFor(() => expect(screen.getByText(text)).toBeTruthy());

describe('turning it on', () => {
  it('is not on Today until it is', async () => {
    await open(memoryFasting());
    expect(screen.queryByTestId('fast-card')).toBeNull();
  });

  it('asks who should not fast first, then how long, then shows it on Today', async () => {
    const store = memoryFasting();
    await open(store);
    await label('Settings');
    await press('Fasting');

    expect(screen.getByText('Fasting isn’t for everyone')).toBeTruthy();
    expect(screen.getByText('You have, or have had, an eating disorder')).toBeTruthy();
    await press('None of these are me');
    await press('14');
    await press('Turn on fasting');

    await shows('Not fasting');
    expect(screen.getByText('14 hours, then 10 to eat')).toBeTruthy();
    expect((await store.read()).plan).toEqual({
      on: true,
      goalHours: 14,
      cautionReadOn: '2026-09-26',
    });
  });

  it('stays off for somebody it is not for', async () => {
    const store = memoryFasting();
    await open(store);
    await label('Settings');
    await press('Fasting');
    await press('Leave fasting off');

    expect(screen.getByText('LOGGING')).toBeTruthy();
    expect((await store.read()).plan.on).toBe(false);
  });

  it('will not go past 18 hours, or under 12', async () => {
    await open(memoryFasting({plan: on}));
    await label('Settings');
    await press('16:8');
    for (let i = 0; i < 4; i++) {
      await label('One hour more');
    }
    expect(screen.getByTestId('goal-hours').props.children).toBe(18);
    expect(screen.getByText('18 hours is the longest Scranly goes.')).toBeTruthy();
    for (let i = 0; i < 8; i++) {
      await label('One hour less');
    }
    expect(screen.getByTestId('goal-hours').props.children).toBe(12);
  });
});

describe('a fast', () => {
  it('starts on a tap, with the hours chosen', async () => {
    const store = memoryFasting({plan: {...on, goalHours: 14}});
    await open(store);
    await label('Start fast');

    await shows('Fasting for 0m');
    expect((await store.read()).fasts).toEqual([
      expect.objectContaining({startedAt: morning.toISOString(), goalHours: 14}),
    ]);
  });

  it('ends on a tap, and says when the eating window closes', async () => {
    const store = memoryFasting({plan: on, fasts: [running]});
    await open(store, at(26, 12, 22));
    await label('End fast');

    await shows('Your 8 hours end at 8:22pm');
    expect(screen.getByText('Fast ended, 16h 12m')).toBeTruthy();
    expect((await store.read()).fasts[0].endedAt).toBe(at(26, 12, 22).toISOString());
  });

  it('carries on after an Undo, from when it really started', async () => {
    const store = memoryFasting({plan: on, fasts: [running]});
    await open(store);
    await label('End fast');
    await shows('Eating window');
    await press('Undo');

    await shows('Fasting for 11h 20m');
    expect((await store.read()).fasts).toEqual([running]);
  });

  it('cannot leave two running, by starting again before the Undo has gone', async () => {
    await open(memoryFasting({plan: on, fasts: [running]}));
    await label('End fast');
    await shows('Undo');
    await label('Start fast');

    await shows('Fasting for 0m');
    expect(screen.queryByText('Undo')).toBeNull();
  });

  it('says so when it could not be started, and goes on trying', async () => {
    const quiet = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const store = memoryFasting({plan: on});
    const write = store.writeFasts;
    let full = true;
    store.writeFasts = async fasts => {
      if (full) {
        throw new Error('disk full');
      }
      return write(fasts);
    };
    await open(store);
    await label('Start fast');

    await shows('Your fast didn’t start');
    expect(screen.getByText('Not fasting')).toBeTruthy();
    full = false;
    await press('Try again');
    await shows('Fasting for 0m');
    quiet.mockRestore();
  });

  it('keeps its Undo when ending only worked the second time', async () => {
    const quiet = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const store = memoryFasting({plan: on, fasts: [running]});
    const write = store.writeFasts;
    store.writeFasts = async () => {
      throw new Error('disk full');
    };
    await open(store);
    await label('End fast');
    await shows('Your fast didn’t end');
    store.writeFasts = write;
    await press('Try again');

    await shows('Fast ended, 11h 20m');
    expect(screen.getByText('Undo')).toBeTruthy();
    quiet.mockRestore();
  });

  it('is not on a past day', async () => {
    await open(memoryFasting({plan: on, fasts: [running]}));
    await label('Pick a day');
    await press('24');
    await waitFor(() => expect(screen.queryByTestId('fast-card')).toBeNull());
  });
});

describe('as time passes', () => {
  afterEach(() => jest.setSystemTime(new Date(2026, 8, 16, 12)));

  it('counts by itself', async () => {
    jest.setSystemTime(morning);
    await render(
      <Root
        store={memoryStore({profile: kyel, goal: kyelsGoal})}
        fasting={memoryFasting({plan: on, fasts: [running]})}
        initialRoute="Today"
      />,
    );
    expect(screen.getByText('Fasting for 11h 20m')).toBeTruthy();
    await act(async () => {
      jest.advanceTimersByTime(61_000);
    });
    expect(screen.getByText('Fasting for 11h 21m')).toBeTruthy();
  });

  it('is there in the morning, on the new day, when the app was left open overnight', async () => {
    const heard: ((state: string) => void)[] = [];
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_, tell) => {
      heard.push(tell as (state: string) => void);
      return {remove: () => {}} as ReturnType<typeof AppState.addEventListener>;
    });
    jest.setSystemTime(at(25, 20, 10));
    await render(
      <Root
        store={memoryStore({profile: kyel, goal: kyelsGoal})}
        fasting={memoryFasting({plan: on})}
        initialRoute="Today"
      />,
    );
    await label('Start fast');
    await shows('Fasting for 0m');

    // The phone was asleep: no timer ran, and then the app came back.
    jest.setSystemTime(morning);
    await act(async () => heard.forEach(tell => tell('active')));

    await shows('Fasting for 11h 20m');
    expect(screen.getByText('Weight')).toBeTruthy();
    jest.restoreAllMocks();
  });
});

describe('logging food during one', () => {
  const eat = async () => {
    await press('Log food');
    await fireEvent.changeText(screen.getByLabelText('Search foods and brands'), 'oats');
    await label('Add Porridge oats');
    await press('Add 1 item');
  };

  it('asks, and ends it when that is the answer', async () => {
    const store = memoryFasting({plan: on, fasts: [running]});
    const diary = memoryDiary();
    await open(store, morning, diary);
    await eat();

    await shows('End your fast?');
    expect(
      screen.getByText('Porridge oats is logged for today. You’re 11h 20m into your fast.'),
    ).toBeTruthy();
    // The food is in whatever they say to this.
    expect(await diary.read()).toHaveLength(1);
    await press('End it now');

    await shows('Eating window');
    expect(screen.queryByText('End your fast?')).toBeNull();
  });

  it('never ends it for them', async () => {
    const store = memoryFasting({plan: on, fasts: [running]});
    await open(store);
    await eat();
    await shows('End your fast?');
    await press('Keep fasting');

    await shows('Fasting for 11h 20m');
    expect((await store.read()).fasts).toEqual([running]);
  });

  it('does not ask when none is running, or fasting is off', async () => {
    await open(memoryFasting({plan: on, fasts: [friday]}));
    await eat();
    await shows('Porridge oats');
    expect(screen.queryByText('End your fast?')).toBeNull();
  });
});

describe('one that was forgotten', () => {
  const late = at(26, 22, 15);

  it('asks when it stopped, and offers the hours it was meant to last', async () => {
    const store = memoryFasting({plan: on, fasts: [running]});
    await open(store, late);
    expect(screen.getByText('Still fasting? It’s been 26h')).toBeTruthy();
    await label('Say when you stopped');

    expect(screen.getByText('You started yesterday at 8:10pm')).toBeTruthy();
    expect(screen.getByLabelText('Edit time, 12:10pm')).toBeTruthy();
    await press('Save');

    await shows('Fast ended, 16h 0m');
    expect((await store.read()).fasts[0].endedAt).toBe(at(26, 12, 10).toISOString());
  });

  it('is left running until it is answered', async () => {
    const store = memoryFasting({plan: on, fasts: [running]});
    await open(store, late);
    await label('Say when you stopped');
    await press('I’m still fasting');

    await shows('Still fasting? It’s been 26h');
    expect((await store.read()).fasts).toEqual([running]);
  });
});

describe('putting times right', () => {
  const toFasting = async (store: FastingStore) => {
    await open(store);
    await press('Fasting for 11h 20m');
    await shows('PAST FASTS');
  };

  it('moves the start of the one that is running', async () => {
    const store = memoryFasting({plan: on, fasts: [running]});
    await toFasting(store);
    await label('Change when it started, Yesterday 8:10pm');
    expect(screen.getByText('No changes yet')).toBeTruthy();
    await label('Five minutes earlier');
    await label('Five minutes earlier');
    await press('Save changes');

    await shows('11h 30m');
    expect((await store.read()).fasts[0].startedAt).toBe(at(25, 20).toISOString());
  });

  it('takes a typed time, with the keyboard still open', async () => {
    const store = memoryFasting({plan: on, fasts: [running]});
    await toFasting(store);
    await label('Change when it started, Yesterday 8:10pm');
    await label('Edit time, 8:10pm');
    await fireEvent.changeText(screen.getByTestId('time-input'), '7:3');
    expect(screen.getByText('That isn’t a time yet. Type one like 8:10pm.')).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId('time-input'), '7:30pm');
    await press('Save changes');

    await shows('12h 0m');
  });

  it('changes a past one, and only once it can be right', async () => {
    const store = memoryFasting({plan: on, fasts: [thursday, friday, running]});
    await toFasting(store);
    const rows = screen.getAllByTestId('past-fast');
    expect(within(rows[0]).getByText('16h 10m')).toBeTruthy();
    expect(within(rows[1]).getByText('13h 30m')).toBeTruthy();
    await fireEvent.press(rows[0]);

    expect(screen.getByText('Thursday 8:05pm to yesterday 12:15pm')).toBeTruthy();
    await press('Started');
    await label('Edit time, 8:05pm');
    await fireEvent.changeText(screen.getByTestId('time-input'), '10:30am');
    expect(
      screen.getByText(
        'This runs into Thursday’s fast, which ended at 11:00am. Start it after that.',
      ),
    ).toBeTruthy();
    await press('Save changes');
    expect((await store.read()).fasts).toEqual([thursday, friday, running]);

    await fireEvent.changeText(screen.getByTestId('time-input'), '9pm');
    await press('Save changes');
    await shows('15h 15m');
  });

  it('deletes a past one, and puts it back', async () => {
    const store = memoryFasting({plan: on, fasts: [friday, running]});
    await toFasting(store);
    await fireEvent.press(screen.getByTestId('past-fast'));
    await press('Delete this fast');

    await shows('Yesterday’s fast deleted');
    expect(screen.getByText(/None yet/)).toBeTruthy();
    await press('Undo');
    await waitFor(() => expect(screen.getByTestId('past-fast')).toBeTruthy());
    expect((await store.read()).fasts).toHaveLength(2);
  });

  it('asks before throwing away the one that is running', async () => {
    const store = memoryFasting({plan: on, fasts: [running]});
    await toFasting(store);
    await label('Change when it started, Yesterday 8:10pm');
    await press('Throw this fast away');
    expect(screen.getByText('Throw this fast away?')).toBeTruthy();
    expect((await store.read()).fasts).toHaveLength(1);
    await press('Throw it away');

    await shows('Not fasting');
    expect((await store.read()).fasts).toEqual([]);
  });
});

describe('the plan, once it is on', () => {
  const toPlan = async (store: FastingStore) => {
    await open(store);
    await label('Settings');
    await press('16:8');
  };

  it('changes for the next fast, and leaves this one alone', async () => {
    const store = memoryFasting({plan: on, fasts: [running]});
    await toPlan(store);
    expect(screen.getByText(/keeps the hours it started with/)).toBeTruthy();
    await press('12');
    await press('Save changes');

    await shows('12:12');
    expect((await store.read()).fasts[0].goalHours).toBe(16);
  });

  it('turns off at once with none running, and keeps the past ones', async () => {
    const store = memoryFasting({plan: on, fasts: [friday]});
    await toPlan(store);
    await press('Turn off fasting');

    await shows('Weight');
    expect(screen.queryByTestId('fast-card')).toBeNull();
    const kept = await store.read();
    expect(kept.plan.on).toBe(false);
    expect(kept.fasts).toEqual([friday]);
  });

  it.each([
    ['End it and turn off', 1],
    ['Throw it away and turn off', 0],
  ])('asks what to do with one that is running: %s', async (answer, left) => {
    const store = memoryFasting({plan: on, fasts: [running]});
    await toPlan(store);
    await press('Turn off fasting');
    expect(screen.getByText('Turn off fasting?')).toBeTruthy();
    expect((await store.read()).plan.on).toBe(true);
    await press(answer);

    await waitFor(() => expect(screen.queryByText('Turn off fasting?')).toBeNull());
    const kept = await store.read();
    expect(kept.plan.on).toBe(false);
    expect(kept.fasts.filter(f => f.endedAt !== undefined)).toHaveLength(left);
    expect(kept.fasts).toHaveLength(left);
  });
});

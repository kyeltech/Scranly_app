import {
  LONGEST,
  SHORTEST,
  clockWords,
  clash,
  cardFor,
  eatingUntil,
  hoursAndMinutes,
  pastFasts,
  planName,
  runningFast,
  stepped,
  timeFrom,
  typedTime,
  whenWords,
  withTimes,
} from './fasting';
import type {Fast} from './fasting';

/** Saturday 26 September 2026, at 7:30 in the morning. */
const now = new Date(2026, 8, 26, 7, 30);
const at = (day: number, hour: number, minute = 0) => new Date(2026, 8, day, hour, minute);
const fast = (id: string, start: Date, end?: Date, goalHours = 16): Fast => ({
  id,
  startedAt: start.toISOString(),
  endedAt: end?.toISOString(),
  goalHours,
});

const running = fast('now', at(25, 20, 10));
const friday = fast('fri', at(24, 20, 5), at(25, 12, 15));
const thursday = fast('thu', at(23, 21, 30), at(24, 11));

describe('the words', () => {
  it('says a time the way a person here would', () => {
    expect(clockWords(at(26, 20, 10))).toBe('8:10pm');
    expect(clockWords(at(26, 0, 5))).toBe('12:05am');
    expect(clockWords(at(26, 12))).toBe('12:00pm');
  });

  it('counts whole minutes, and leaves out hours there are none of', () => {
    expect(hoursAndMinutes(680)).toBe('11h 20m');
    expect(hoursAndMinutes(960)).toBe('16h 0m');
    expect(hoursAndMinutes(9)).toBe('9m');
  });

  it('names a day by how near it is', () => {
    expect(whenWords(at(26, 12, 10), now)).toBe('Today 12:10pm');
    expect(whenWords(at(25, 20, 10), now)).toBe('Yesterday 8:10pm');
    expect(whenWords(at(24, 20, 5), now)).toBe('Thursday 8:05pm');
    // Last Saturday is not this one, so a week back the name alone would lie.
    expect(whenWords(at(19, 20), now)).toBe('19 Sep 8:00pm');
  });

  it('calls a plan by its two halves', () => {
    expect(planName(16)).toBe('16:8');
    expect([SHORTEST, LONGEST]).toEqual([12, 18]);
  });
});

describe('the card on Today', () => {
  const plan = {on: true, goalHours: 16};

  it('is not there until fasting is turned on', () => {
    expect(cardFor({...plan, on: false}, [], now)).toBeUndefined();
  });

  it('says there is none running, and what one would be', () => {
    expect(cardFor(plan, [], now)).toMatchObject({
      kind: 'idle',
      title: 'Not fasting',
      sub: '16 hours, then 8 to eat',
    });
  });

  it('counts from when it started, so it is right after the app was closed', () => {
    expect(cardFor(plan, [running], now)).toMatchObject({
      kind: 'running',
      title: 'Fasting for 11h 20m',
      sub: '4h 40m to go, until 12:10pm',
    });
    expect(cardFor(plan, [running], now)?.part).toBeCloseTo(680 / 960);
  });

  it('says the hours are done, and does not cheer for more', () => {
    expect(cardFor(plan, [running], at(26, 12, 22))).toMatchObject({
      kind: 'reached',
      title: 'Fasting for 16h 12m',
      sub: 'Your 16 hours are done',
      part: 1,
    });
  });

  it('keeps the goal a fast started with, whatever the plan says now', () => {
    expect(cardFor({on: true, goalHours: 12}, [running], now)?.sub).toBe(
      '4h 40m to go, until 12:10pm',
    );
  });

  it('asks after a whole day, and not a minute before', () => {
    expect(cardFor(plan, [running], at(26, 20, 9))?.kind).toBe('reached');
    expect(cardFor(plan, [running], at(26, 22, 15))).toMatchObject({
      kind: 'long',
      title: 'Still fasting? It’s been 26h',
      sub: 'Tell Scranly when you stopped',
    });
  });

  it('says when the eating window closes, then goes back to not fasting', () => {
    const ended = fast('now', at(25, 20, 10), at(26, 12, 22));
    expect(cardFor(plan, [ended], at(26, 13))).toMatchObject({
      kind: 'eating',
      title: 'Eating window',
      sub: 'Your 8 hours end at 8:22pm',
    });
    expect(eatingUntil([ended], at(26, 13))).toEqual(at(26, 20, 22));
    expect(cardFor(plan, [ended], at(26, 20, 23))?.kind).toBe('idle');
  });
});

describe('the fasts', () => {
  it('finds the one with no end, and lists the rest newest first', () => {
    const all = [thursday, running, friday];
    expect(runningFast(all)?.id).toBe('now');
    expect(pastFasts(all).map(f => f.id)).toEqual(['fri', 'thu']);
  });
});

describe('times that cannot be right', () => {
  it('lets a good one through', () => {
    expect(clash(friday, [thursday, friday, running], now)).toBeUndefined();
    expect(clash(running, [thursday, friday, running], now)).toBeUndefined();
  });

  it('turns away the future', () => {
    expect(clash(fast('now', at(26, 7, 31)), [], now)).toBe(
      'That hasn’t happened yet. Choose a time before now.',
    );
    expect(clash(fast('fri', at(25, 20), at(26, 8)), [], now)).toMatch(/hasn’t happened yet/);
  });

  it('turns away an end before its start, or on it', () => {
    expect(clash(fast('fri', at(25, 12), at(25, 12)), [], now)).toBe(
      'It has to end after it started.',
    );
  });

  it('names the earlier fast it runs into', () => {
    expect(clash(fast('fri', at(24, 10, 30), at(25, 12, 15)), [thursday, friday], now)).toBe(
      'This runs into Thursday’s fast, which ended at 11:00am. Start it after that.',
    );
  });

  it('names the later one', () => {
    expect(clash(fast('thu', at(23, 21, 30), at(24, 21)), [thursday, friday], now)).toBe(
      'This runs into yesterday’s fast, which started at 8:05pm. End it before that.',
    );
    expect(clash(fast('fri', at(24, 20, 5), at(25, 21)), [friday, running], now)).toBe(
      'This runs into the fast you’re on, which started at 8:10pm. End it before that.',
    );
  });

  it('lets one start on the minute another ended', () => {
    expect(clash(fast('fri', at(24, 11), at(25, 12)), [thursday, friday], now)).toBeUndefined();
  });
});

describe('changing a time', () => {
  it('steps five minutes, and across midnight', () => {
    expect(stepped(at(25, 0, 3), -5)).toEqual(at(24, 23, 58));
  });

  it('puts a time of day on another day', () => {
    expect(timeFrom(at(26, 0), at(25, 20, 10))).toEqual(at(26, 20, 10));
  });

  it('reads a time however it was typed', () => {
    const evening = at(25, 20, 10);
    expect(typedTime('9:45pm', evening)).toEqual(at(25, 21, 45));
    expect(typedTime('9.45 PM', evening)).toEqual(at(25, 21, 45));
    expect(typedTime('21:45', evening)).toEqual(at(25, 21, 45));
    expect(typedTime('9pm', evening)).toEqual(at(25, 21, 0));
    expect(typedTime('945pm', evening)).toEqual(at(25, 21, 45));
    expect(typedTime('12:05am', evening)).toEqual(at(25, 0, 5));
    // Neither am nor pm: whichever half of the day it was already in.
    expect(typedTime('9:45', evening)).toEqual(at(25, 21, 45));
    expect(typedTime('9:45', at(25, 8))).toEqual(at(25, 9, 45));
    // Except that a bare 12 is midday, which is what people mean by it.
    expect(typedTime('12:05', at(25, 8))).toEqual(at(25, 12, 5));
  });

  it('does not guess at half a time', () => {
    for (const text of ['', 'pm', '9:7x', '25:00', '9:75pm', '13pm']) {
      expect(typedTime(text, at(25, 20))).toBeUndefined();
    }
  });

  it('counts real hours across the night the clocks go back', () => {
    // 25 October 2026 in London has two one o’clocks.
    const long = fast('x', new Date('2026-10-24T19:00:00Z'), new Date('2026-10-25T11:00:00Z'));
    expect(withTimes(long, {}).goalHours).toBe(16);
    expect(hoursAndMinutes((Date.parse(long.endedAt!) - Date.parse(long.startedAt)) / 60000)).toBe(
      '16h 0m',
    );
  });
});

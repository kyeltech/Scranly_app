import {memoryFasting} from './memory';
import {isFast, isPlan} from './fasting';

const fast = {id: 'f1', startedAt: '2026-09-15T19:10:00.000Z', goalHours: 16};

describe('the fasting store', () => {
  it('starts off, with nothing in it', async () => {
    await expect(memoryFasting().read()).resolves.toEqual({
      plan: {on: false, goalHours: 16},
      fasts: [],
    });
  });

  it('gives back what was written, and not the same object', async () => {
    const store = memoryFasting();
    const mine = {...fast};
    await store.writeFasts([mine]);
    await store.writePlan({on: true, goalHours: 14, cautionReadOn: '2026-09-16'});
    mine.goalHours = 12;

    const read = await store.read();
    expect(read.fasts[0].goalHours).toBe(16);
    expect(read.plan).toEqual({on: true, goalHours: 14, cautionReadOn: '2026-09-16'});
  });
});

describe('what counts as a plan', () => {
  it('needs a length that can be chosen', () => {
    expect(isPlan({on: false, goalHours: 12})).toBe(true);
    for (const goalHours of [11, 19, 16.5, '16', undefined]) {
      expect(isPlan({on: false, goalHours})).toBe(false);
    }
    expect(isPlan(null)).toBe(false);
    expect(isPlan('on')).toBe(false);
  });

  it('is not on until somebody has read who should not fast', () => {
    expect(isPlan({on: true, goalHours: 16})).toBe(false);
    expect(isPlan({on: true, goalHours: 16, cautionReadOn: '2026-09-16'})).toBe(true);
  });
});

describe('what counts as a fast', () => {
  it('is one with no end, or a real one', () => {
    expect(isFast(fast)).toBe(true);
    expect(isFast({...fast, endedAt: '2026-09-16T11:10:00.000Z'})).toBe(true);
  });

  it('is not one with a broken time, or no id', () => {
    expect(isFast({...fast, startedAt: 'last night'})).toBe(false);
    expect(isFast({...fast, endedAt: 'noon'})).toBe(false);
    expect(isFast({...fast, id: undefined})).toBe(false);
    expect(isFast(null)).toBe(false);
  });
});

import {createMMKV} from 'react-native-mmkv';
import {
  DIARY_KEY,
  FASTING_PLAN_KEY,
  FASTS_KEY,
  MEALS_KEY,
  mmkvDiary,
  mmkvFasting,
  mmkvFoods,
  mmkvMeals,
  mmkvStore,
  mmkvWeight,
  SETUP_KEY,
  storeFailure,
  WEIGHT_KEY,
} from './mmkv';
import type {DiaryEntry} from '../domain/diary';
import {food} from '../domain/food';
import {kyel, kyelsGoal} from '../fixtures/profile';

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

jest.mock('react-native-mmkv');

beforeEach(() => {
  mmkvMock.__resetMmkv();
});

const setup = {profile: kyel, goal: kyelsGoal};

describe('the MMKV store', () => {
  it('has nothing to say on a fresh install', async () => {
    await expect(mmkvStore().read()).resolves.toBeNull();
  });

  it('gives back the setup it was handed', async () => {
    const store = mmkvStore();

    await store.write(setup);

    await expect(store.read()).resolves.toEqual(setup);
  });

  it('survives the process, which is the whole point', async () => {
    await mmkvStore().write(setup);

    // A second store over the same storage: a relaunch, as far as this seam
    // can model one.
    await expect(mmkvStore().read()).resolves.toEqual(setup);
  });

  it('starts over when it is cleared', async () => {
    const store = mmkvStore();
    await store.write(setup);

    await store.clear();

    await expect(store.read()).resolves.toBeNull();
  });

  it('reads as not set up when the record will not parse', async () => {
    mmkvMock.__setRaw(SETUP_KEY, '{"profile":{"weightKg":83,');

    await expect(mmkvStore().read()).resolves.toBeNull();
  });

  it('reads as not set up when the record parses but is not a setup', async () => {
    // An older shape, or a half-written one. Opening Today on this would show
    // targets worked out from nothing.
    mmkvMock.__setRaw(SETUP_KEY, JSON.stringify({profile: {weightKg: 83}}));

    await expect(mmkvStore().read()).resolves.toBeNull();
  });

  it('stores one record, not a field per key', async () => {
    // A setup written field by field can be read back half-applied. One key
    // is either there or it is not.
    await mmkvStore().write(setup);

    expect(JSON.parse(mmkvMock.__getRaw(SETUP_KEY))).toEqual(setup);
  });

  describe('answering without waiting', () => {
    // The reason MMKV was chosen over AsyncStorage: the gate can know which
    // screen to open before anything is drawn, so there is no loading frame
    // and no state that starts out unknown.
    it('gives the saved setup straight back, no promise', async () => {
      await mmkvStore().write(setup);

      expect(mmkvStore().peek?.()).toEqual(setup);
    });

    it('says so, rather than guessing, on a fresh install', () => {
      expect(mmkvStore().peek?.()).toBeNull();
    });

    it('applies the same suspicion as the slow read', () => {
      mmkvMock.__setRaw(SETUP_KEY, 'not json at all');

      expect(mmkvStore().peek?.()).toBeNull();
    });

    it('declines to answer at all when there is no pod, rather than saying empty', () => {
      // Nothing can be told apart here: a missing pod is not the same fact as
      // an empty store, and claiming `null` would send a returning user back
      // through setup on the strength of a build problem.
      mmkvMock.__setMmkvNative(false);

      expect(mmkvStore().peek?.()).toBeUndefined();
    });
  });

  /**
   * The silence that cost a round trip: a build with no pod asked for setup on
   * every launch and said nothing about why. Both ways the store can fail now
   * leave a reason behind.
   */
  describe('saying why it failed', () => {
    it('has no complaint when the storage opened', () => {
      mmkvStore();

      expect(storeFailure()).toBeUndefined();
    });

    it('keeps the native error when the storage will not open', () => {
      mmkvMock.__setMmkvNative(false);

      mmkvStore();

      expect(storeFailure()).toMatch(/not registered/);
    });

    it('names the key it could not write', async () => {
      const store = mmkvStore();
      mmkvMock.__setWriteError(new Error('mmkv: instance is read-only'));

      await expect(store.write(setup)).rejects.toThrow(/read-only/);
    });

    it('forgets the last failure when a later store opens cleanly', () => {
      mmkvMock.__setMmkvNative(false);
      mmkvStore();
      expect(storeFailure()).toBeDefined();

      mmkvMock.__setMmkvNative(true);
      mmkvStore();

      expect(storeFailure()).toBeUndefined();
    });
  });

  describe('when the pod never got installed', () => {
    // The JS half of a nitro module looks perfectly healthy without its pod,
    // and createMMKV throws only when it is called. The app has to boot.
    beforeEach(() => {
      mmkvMock.__setMmkvNative(false);
    });

    it('still builds a store rather than throwing on the way up', () => {
      expect(() => mmkvStore()).not.toThrow();
    });

    it('reads as not set up, so setup is asked rather than nothing shown', async () => {
      await expect(mmkvStore().read()).resolves.toBeNull();
    });

    it('does not crash the app on a write it cannot make', async () => {
      // Losing setup beats taking the app down on the last tap of setup, but
      // it must be a rejection a caller can see and not a silent success.
      await expect(mmkvStore().write(setup)).rejects.toThrow(/not registered/);
    });

    it('does not retry the native module on every call', async () => {
      const store = mmkvStore();
      await store.read();
      await store.read();
      await store.write(setup).catch(() => {});

      // Asked once, on construction. A throwing native call per read is a
      // cost paid on the path that draws the first screen.
      expect(createMMKV).toHaveBeenCalledTimes(1);
    });
  });
});

/* ------------------------------------------------------------------ *
 * The diary                                                           *
 * ------------------------------------------------------------------ */

const logged = (over: Partial<DiaryEntry> = {}): DiaryEntry => ({
  id: 'e1',
  date: '2026-09-16',
  name: 'Porridge oats',
  portion: '80 g',
  kcal: 303,
  proteinG: 10,
  carbsG: 54,
  fatG: 6,
  meal: 'Breakfast',
  ...over,
});

describe('the MMKV diary', () => {
  it('changes one entry in place, and leaves the order alone', async () => {
    const diary = mmkvDiary();
    await diary.add(logged({id: 'a'}));
    await diary.add(logged({id: 'b'}));

    await diary.update(logged({id: 'a', kcal: 1}));

    expect((await diary.read()).map(e => [e.id, e.kcal])).toEqual([['a', 1], ['b', logged().kcal]]);
  });

  it('refuses to change an entry that is not there', async () => {
    await expect(mmkvDiary().update(logged({id: 'gone'}))).rejects.toThrow(/no longer/);
  });

  it('puts an entry back where it was', async () => {
    const diary = mmkvDiary();
    await diary.add(logged({id: 'a'}));
    await diary.add(logged({id: 'c'}));

    await diary.insert(logged({id: 'b'}), 1);

    expect((await diary.read()).map(e => e.id)).toEqual(['a', 'b', 'c']);
  });

  it('adds several in one write, and takes them out in one', async () => {
    const diary = mmkvDiary();
    await diary.add(logged({id: 'a'}));
    await diary.addAll([logged({id: 'b'}), logged({id: 'c'})]);
    expect((await diary.read()).map(e => e.id)).toEqual(['a', 'b', 'c']);

    await diary.removeAll(['a', 'c']);
    expect((await diary.read()).map(e => e.id)).toEqual(['b']);
  });

  it('is empty on a fresh install', async () => {
    await expect(mmkvDiary().read()).resolves.toEqual([]);
  });

  it('gives back what was logged', async () => {
    const diary = mmkvDiary();

    await diary.add(logged());

    await expect(diary.read()).resolves.toEqual([logged()]);
  });

  it('survives the process, which is the whole point', async () => {
    await mmkvDiary().add(logged());

    // A second diary over the same storage: a relaunch, as far as this seam
    // can model one.
    await expect(mmkvDiary().read()).resolves.toEqual([logged()]);
  });

  it('takes an entry off by id', async () => {
    const diary = mmkvDiary();
    await diary.add(logged({id: 'a'}));
    await diary.add(logged({id: 'b'}));

    await diary.remove('a');

    expect((await diary.read()).map(e => e.id)).toEqual(['b']);
  });

  it('answers without waiting, like the setup store', async () => {
    await mmkvDiary().add(logged());

    expect(mmkvDiary().peek?.()).toEqual([logged()]);
  });

  it('reads as empty when the record will not parse', async () => {
    mmkvMock.__setRaw(DIARY_KEY, '[{"id":"a",');

    await expect(mmkvDiary().read()).resolves.toEqual([]);
  });

  it('drops a single unusable entry rather than the whole diary', async () => {
    // One good row and one missing its calories. Counting the bad one as zero
    // would quietly read as a day further under budget than it was.
    mmkvMock.__setRaw(
      DIARY_KEY,
      JSON.stringify([logged({id: 'good'}), {id: 'bad', name: 'Mystery'}]),
    );

    const entries = await mmkvDiary().read();

    expect(entries.map(e => e.id)).toEqual(['good']);
  });

  describe('when the pod never got installed', () => {
    beforeEach(() => {
      mmkvMock.__setMmkvNative(false);
    });

    it('reads as empty rather than taking the app down', async () => {
      await expect(mmkvDiary().read()).resolves.toEqual([]);
    });

    it('rejects the write, so a lost meal is not silent', async () => {
      await expect(mmkvDiary().add(logged())).rejects.toThrow(/not registered/);
    });

    it('declines to answer rather than claiming the diary is empty', () => {
      expect(mmkvDiary().peek?.()).toBeUndefined();
    });

    it('rejects a removal too, rather than reporting a deletion that never happened', async () => {
      await expect(mmkvDiary().remove('a')).rejects.toThrow(/not registered/);
    });
  });
});

describe('the MMKV foods and saved meals', () => {
  const oats = food({id: 'oats', name: 'Oats', portion: '40 g', kcal: 152, proteinG: 5, carbsG: 27, fatG: 3});
  const meal = {id: 'm', name: 'Usual breakfast', items: [{foodId: 'oats', portionG: 40}]};

  it('keeps foods, corrects one where it stands and takes one out', async () => {
    await mmkvFoods().addAll([oats, {...oats, id: 'b'}]);
    await mmkvFoods().update({...oats, kcal: 150});
    expect((await mmkvFoods().read()).map(f => [f.id, f.kcal])).toEqual([['oats', 150], ['b', 152]]);
    await expect(mmkvFoods().update({...oats, id: 'gone'})).rejects.toThrow(/no longer/);

    await mmkvFoods().remove('oats');
    expect((await mmkvFoods().read()).map(f => f.id)).toEqual(['b']);
  });

  it('keeps meals across a relaunch, and drops only a damaged one', async () => {
    await expect(mmkvMeals().read()).resolves.toEqual([]);
    await mmkvMeals().write([meal]);
    expect(mmkvMeals().peek?.()).toEqual([meal]);

    mmkvMock.__setRaw(MEALS_KEY, JSON.stringify([meal, {id: 'x', name: 'Hollow', items: []}]));
    await expect(mmkvMeals().read()).resolves.toEqual([meal]);
    mmkvMock.__setRaw(MEALS_KEY, '{not json');
    await expect(mmkvMeals().read()).resolves.toEqual([]);
  });

  it('refuses out loud when there is nowhere to write', async () => {
    mmkvMock.__setMmkvNative(false);
    await expect(mmkvMeals().write([meal])).rejects.toThrow(/not registered/);
    await expect(mmkvFoods().addAll([oats])).rejects.toThrow(/not registered/);
    await expect(mmkvFoods().update(oats)).rejects.toThrow(/not registered/);
    await expect(mmkvFoods().remove('oats')).rejects.toThrow(/not registered/);
    expect(mmkvMeals().peek?.()).toBeUndefined();
  });
});

describe('the MMKV weight log', () => {
  const weighed = {date: '2026-09-25', kg: 79.6};

  it('is empty on a fresh install', async () => {
    await expect(mmkvWeight().read()).resolves.toEqual([]);
  });

  it('gives back what was weighed', async () => {
    await mmkvWeight().add(weighed);

    await expect(mmkvWeight().read()).resolves.toEqual([weighed]);
  });

  it('survives the process, which is the whole point of a trend', async () => {
    await mmkvWeight().add(weighed);

    // A second store over the same storage: a relaunch, as far as this models one.
    await expect(mmkvWeight().read()).resolves.toEqual([weighed]);
  });

  it('drops a record with no number rather than reading it as zero', async () => {
    mmkvMock.__setRaw(WEIGHT_KEY, JSON.stringify([weighed, {date: '2026-09-26'}]));

    await expect(mmkvWeight().read()).resolves.toEqual([weighed]);
  });
});

describe('the MMKV fasting store', () => {
  const fast = {id: 'f1', startedAt: '2026-09-15T19:10:00.000Z', goalHours: 16};
  const plan = {on: true, goalHours: 16, cautionReadOn: '2026-09-15'};
  const off = {on: false, goalHours: 16};

  it('still has a running fast after a relaunch', async () => {
    await mmkvFasting().writePlan(plan);
    await mmkvFasting().writeFasts([fast]);

    expect(mmkvFasting().peek?.()).toEqual({plan, fasts: [fast]});
    await expect(mmkvFasting().read()).resolves.toEqual({plan, fasts: [fast]});
  });

  it('is off and empty on a fresh install', () => {
    expect(mmkvFasting().peek?.()).toEqual({plan: off, fasts: []});
  });

  it('keeps the fasts when the plan is broken, and turns fasting off', async () => {
    await mmkvFasting().writeFasts([fast]);
    mmkvMock.__setRaw(FASTING_PLAN_KEY, '{"on":true');

    expect(mmkvFasting().peek?.()).toEqual({plan: off, fasts: [fast]});
  });

  it('skips a fast it cannot count, and keeps the rest', () => {
    mmkvMock.__setRaw(FASTS_KEY, JSON.stringify([{...fast, startedAt: 'last night'}, fast]));
    expect(mmkvFasting().peek?.()?.fasts).toEqual([fast]);
    mmkvMock.__setRaw(FASTS_KEY, '"none"');
    expect(mmkvFasting().peek?.()?.fasts).toEqual([]);
  });

  it('refuses to pretend it saved with no storage to save to', async () => {
    const quiet = jest.spyOn(console, 'warn').mockImplementation(() => {});
    mmkvMock.__setMmkvNative(false);
    const store = mmkvFasting();

    expect(store.peek?.()).toBeUndefined();
    await expect(store.read()).resolves.toEqual({plan: off, fasts: []});
    await expect(store.writeFasts([fast])).rejects.toThrow();
    await expect(store.writePlan(plan)).rejects.toThrow();
    quiet.mockRestore();
  });
});

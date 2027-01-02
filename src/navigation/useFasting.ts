import {useEffect, useRef, useState} from 'react';
import {AppState} from 'react-native';
import {FIRST_PLAN} from '../domain/fasting';
import type {Fast, FastingPlan} from '../domain/fasting';
import type {Fasting, FastingStore} from '../store/fasting';

/**
 * The plan and the fasts, read once and held here.
 *
 * The store is written first and the screen follows, the same as the saved
 * meals. Every one of these rejects when it could not be saved.
 */
export function useFasting(store: FastingStore) {
  const [held, setHeld] = useState<Fasting>(() => store.peek?.() ?? {plan: FIRST_PLAN, fasts: []});
  /** What is held right now, for an undo made renders ago: it must not write back an old list. */
  const latest = useRef(held);

  const hold = (next: Fasting) => {
    latest.current = next;
    setHeld(next);
  };

  useEffect(() => {
    let live = true;
    store
      .read()
      .then(read => {
        if (live) {
          latest.current = read;
          setHeld(read);
        }
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [store]);

  const write = async (fasts: Fast[]) => {
    await store.writeFasts(fasts);
    hold({...latest.current, fasts});
  };

  return {
    ...held,
    /** In place of the one with its id, or added when there is none. */
    put: (fast: Fast) => {
      const {fasts} = latest.current;
      return write(
        fasts.some(f => f.id === fast.id)
          ? fasts.map(f => (f.id === fast.id ? fast : f))
          : [...fasts, fast],
      );
    },
    drop: (id: string) => write(latest.current.fasts.filter(f => f.id !== id)),
    setPlan: async (plan: FastingPlan) => {
      await store.writePlan(plan);
      hold({...latest.current, plan});
    },
  };
}

/** Often enough that the minutes on screen are right. */
const TICK_MS = 15_000;

/**
 * Draws again when the app is come back to, which can be on another day, and as
 * time passes while something on screen is `counting`. The times are worked out
 * from the clock, so all this has to do is look at it.
 */
export function useTick(counting: boolean) {
  const [, tick] = useState(0);
  useEffect(() => {
    const back = AppState.addEventListener('change', state => {
      if (state === 'active') {
        tick(n => n + 1);
      }
    });
    return () => back.remove();
  }, []);
  useEffect(() => {
    if (!counting) {
      return undefined;
    }
    const timer = setInterval(() => tick(n => n + 1), TICK_MS);
    return () => clearInterval(timer);
  }, [counting]);
}

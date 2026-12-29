import {LONGEST, SHORTEST} from '../domain/fasting';
import type {Fast, FastingPlan} from '../domain/fasting';

export type Fasting = {plan: FastingPlan; fasts: Fast[]};

/**
 * Where fasting is kept: what was chosen, and each fast.
 *
 * The fasts are written whole, like the saved meals. There are few of them, and
 * ending one or correcting its times is a change to a record already there.
 */
export type FastingStore = {
  read: () => Promise<Fasting>;
  /** The same answer without the wait. `undefined` means cannot answer. */
  peek?: () => Fasting | undefined;
  writePlan: (plan: FastingPlan) => Promise<void>;
  writeFasts: (fasts: Fast[]) => Promise<void>;
};

const isMoment = (value: unknown): value is string =>
  typeof value === 'string' && !Number.isNaN(Date.parse(value));

const isGoal = (value: unknown): value is number =>
  Number.isInteger(value) && (value as number) >= SHORTEST && (value as number) <= LONGEST;

/**
 * Whether a value read back out is a plan to go by.
 *
 * On, with nobody having read who should not fast, is not one: that is asked
 * first, so a record that says otherwise is a broken one.
 */
export function isPlan(value: unknown): value is FastingPlan {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const plan = value as Partial<FastingPlan>;
  return (
    typeof plan.on === 'boolean' &&
    isGoal(plan.goalHours) &&
    (!plan.on || typeof plan.cautionReadOn === 'string')
  );
}

/** Whether a value read back out is a fast that can be counted. */
export function isFast(value: unknown): value is Fast {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const fast = value as Partial<Fast>;
  return (
    typeof fast.id === 'string' &&
    isMoment(fast.startedAt) &&
    (fast.endedAt === undefined || isMoment(fast.endedAt)) &&
    isGoal(fast.goalHours)
  );
}

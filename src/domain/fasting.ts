/**
 * Fasting: the plan, the fasts, and what the screens say about them (ADR-0016).
 *
 * Nothing here is counted by a clock that has to keep running. How long a fast
 * has lasted is the time now less the time it started, so it is right after the
 * app was closed, killed, or the phone was off.
 */

/** What somebody chose. One per phone. */
export type FastingPlan = {
  on: boolean;
  /** Whole hours. 16 means 16:8. */
  goalHours: number;
  /** The day they read who should not fast, ISO. It is asked before `on`. */
  cautionReadOn?: string;
};

export type Fast = {
  id: string;
  /** Exact moments, so a fast over the night the clocks change counts real hours. */
  startedAt: string;
  /** Missing while it is running. */
  endedAt?: string;
  /** Copied from the plan at the start: changing the plan never rewrites a past fast. */
  goalHours: number;
};

/** The hours that can be chosen (Kyel, 28 December 2026). */
export const SHORTEST = 12;
export const LONGEST = 18;

export const FIRST_PLAN: FastingPlan = {on: false, goalHours: 16};

/** After this the app asks, because nobody sets out to fast that long here. */
const FORGOTTEN_MINUTES = 24 * 60;

const MINUTE = 60_000;
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** Rounded, because a day is 23 or 25 hours long twice a year. */
const daysBetween = (from: Date, to: Date) =>
  Math.round((midnight(to).getTime() - midnight(from).getTime()) / (24 * 60 * MINUTE));

export const started = (fast: Fast) => new Date(fast.startedAt);
export const ended = (fast: Fast) => (fast.endedAt === undefined ? undefined : new Date(fast.endedAt));

/** Whole minutes it lasted, or has lasted so far. */
export function minutesOf(fast: Fast, now: Date): number {
  const end = ended(fast) ?? now;
  return Math.max(0, Math.floor((end.getTime() - started(fast).getTime()) / MINUTE));
}

/** When its hours are up. */
export const goalAt = (fast: Fast) =>
  new Date(started(fast).getTime() + fast.goalHours * 60 * MINUTE);

/** '16:8'. */
export const planName = (goalHours: number) => `${goalHours}:${24 - goalHours}`;

/** '11h 20m', or '9m' in the first hour. */
export function hoursAndMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = Math.floor(minutes % 60);
  return hours === 0 ? `${rest}m` : `${hours}h ${rest}m`;
}

/** '8:10pm'. */
export function clockWords(d: Date): string {
  const hour = d.getHours();
  const minute = String(d.getMinutes()).padStart(2, '0');
  return `${hour % 12 === 0 ? 12 : hour % 12}:${minute}${hour < 12 ? 'am' : 'pm'}`;
}

/** 'Today', 'Yesterday', 'Thursday', and a date once the name alone could be last week's. */
export function dayWords(d: Date, now: Date): string {
  const back = daysBetween(d, now);
  if (back === 0) {
    return 'Today';
  }
  if (back === 1) {
    return 'Yesterday';
  }
  return back > 1 && back < 7 ? DAYS[d.getDay()] : `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

/** 'Yesterday 8:10pm'. */
export const whenWords = (d: Date, now: Date) => `${dayWords(d, now)} ${clockWords(d)}`;

/** 'Thursday’s fast', by the day it ended. 'today’s' and 'yesterday’s' in a sentence. */
export function fastName(fast: Fast, now: Date, inSentence = false): string {
  const day = dayWords(ended(fast) ?? now, now);
  const said = inSentence && (day === 'Today' || day === 'Yesterday') ? day.toLowerCase() : day;
  return `${said}’s fast`;
}

export const runningFast = (fasts: Fast[]) => fasts.find(f => f.endedAt === undefined);

/** The finished ones, newest first. */
export const pastFasts = (fasts: Fast[]) =>
  fasts
    .filter(f => f.endedAt !== undefined)
    .sort((a, b) => Date.parse(b.endedAt!) - Date.parse(a.endedAt!));

/** When the eating window after the last fast closes, while it is still open. */
export function eatingUntil(fasts: Fast[], now: Date): Date | undefined {
  const [last] = pastFasts(fasts);
  if (last === undefined || runningFast(fasts) !== undefined) {
    return undefined;
  }
  const until = new Date(Date.parse(last.endedAt!) + (24 - last.goalHours) * 60 * MINUTE);
  return until > now ? until : undefined;
}

/** 'Your 8 hours end at 8:22pm'. */
export function eatingWords(fasts: Fast[], now: Date): string | undefined {
  const until = eatingUntil(fasts, now);
  const [last] = pastFasts(fasts);
  return until && `Your ${24 - last.goalHours} hours end at ${clockWords(until)}`;
}

export const timeLeft = (fast: Fast, now: Date) =>
  `${hoursAndMinutes(fast.goalHours * 60 - minutesOf(fast, now))} to go`;

/** What the card on Today says. */
export type FastCard = {
  kind: 'idle' | 'running' | 'reached' | 'long' | 'eating';
  title: string;
  sub: string;
  /** 0 to 1 of the way there, where there is a bar to draw. */
  part?: number;
};

export function cardFor(plan: FastingPlan, fasts: Fast[], now: Date): FastCard | undefined {
  if (!plan.on) {
    return undefined;
  }
  const fast = runningFast(fasts);
  if (fast === undefined) {
    const eating = eatingWords(fasts, now);
    return eating
      ? {kind: 'eating', title: 'Eating window', sub: eating}
      : {
          kind: 'idle',
          title: 'Not fasting',
          sub: `${plan.goalHours} hours, then ${24 - plan.goalHours} to eat`,
        };
  }
  const minutes = minutesOf(fast, now);
  if (isForgotten(fast, now)) {
    return {
      kind: 'long',
      title: `Still fasting? It’s been ${Math.floor(minutes / 60)}h`,
      sub: 'Tell Scranly when you stopped',
    };
  }
  const title = `Fasting for ${hoursAndMinutes(minutes)}`;
  return isReached(fast, now)
    ? {kind: 'reached', title, sub: `Your ${fast.goalHours} hours are done`, part: 1}
    : {
        kind: 'running',
        title,
        sub: `${timeLeft(fast, now)}, until ${clockWords(goalAt(fast))}`,
        part: minutes / (fast.goalHours * 60),
      };
}

export const isReached = (fast: Fast, now: Date) => minutesOf(fast, now) >= fast.goalHours * 60;
export const isForgotten = (fast: Fast, now: Date) => minutesOf(fast, now) >= FORGOTTEN_MINUTES;

/** The same fast at other times. */
export const withTimes = (fast: Fast, times: {start?: Date; end?: Date}): Fast => ({
  ...fast,
  startedAt: times.start?.toISOString() ?? fast.startedAt,
  endedAt: times.end?.toISOString() ?? fast.endedAt,
});

/**
 * Why these times cannot be right, said so it can be put right. Nothing when
 * they can. One fast at a time, and none in the future.
 */
export function clash(fast: Fast, all: Fast[], now: Date): string | undefined {
  const start = started(fast);
  const end = ended(fast);
  if (start > now || (end !== undefined && end > now)) {
    return 'That hasn’t happened yet. Choose a time before now.';
  }
  if (end !== undefined && end <= start) {
    return 'It has to end after it started.';
  }
  for (const other of all) {
    const from = started(other);
    const to = ended(other) ?? now;
    if (other.id === fast.id || from >= (end ?? now) || to <= start) {
      continue;
    }
    const name =
      other.endedAt === undefined ? 'the fast you’re on' : fastName(other, now, true);
    return from < start
      ? `This runs into ${name}, which ended at ${clockWords(to)}. Start it after that.`
      : `This runs into ${name}, which started at ${clockWords(from)}. End it before that.`;
  }
  return undefined;
}

export const stepped = (d: Date, minutes: number) => new Date(d.getTime() + minutes * MINUTE);

/** The time of day from one, on the day of the other. */
export const timeFrom = (day: Date, time: Date) =>
  new Date(day.getFullYear(), day.getMonth(), day.getDate(), time.getHours(), time.getMinutes());

/**
 * A time as somebody types one: '9:45pm', '9.45 PM', '21:45', '9pm', '945pm'.
 *
 * With neither am nor pm it stays in the half of the day it was already in, but
 * a bare 12 is midday.
 * Anything that is not a whole time is nothing, rather than a guess.
 */
export function typedTime(text: string, was: Date): Date | undefined {
  const found = /^(\d{1,2})(?:[:. ]?(\d{2}))?\s*([ap])?\.?m?\.?$/i.exec(text.trim());
  if (found === null) {
    return undefined;
  }
  const half = found[3]?.toLowerCase();
  let hour = Number(found[1]);
  const minute = Number(found[2] ?? 0);
  if (minute > 59 || hour > 23 || (half !== undefined && (hour < 1 || hour > 12))) {
    return undefined;
  }
  if (half !== undefined) {
    hour = (hour % 12) + (half === 'p' ? 12 : 0);
  } else if (hour >= 1 && hour <= 11) {
    hour += (was.getHours() >= 12 ? 12 : 0);
  }
  return new Date(was.getFullYear(), was.getMonth(), was.getDate(), hour, minute);
}

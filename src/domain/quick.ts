import type {DiaryEntry} from './diary';

/**
 * A quick add: calories and macros with no food behind them (ADR-0014).
 *
 * All four numbers are asked for. A missing macro counted as none would put the
 * day's protein, carbs and fat quietly out, so a blank stays a blank and nought
 * has to be typed.
 */

/** The sheet, as it is typed. */
export type QuickForm = {kcal: string; proteinG: string; carbsG: string; fatG: string; name: string};

export const EMPTY_QUICK: QuickForm = {kcal: '', proteinG: '', carbsG: '', fatG: '', name: ''};

/** Everything about an entry except which one it is, and when. */
export type Quick = Pick<
  DiaryEntry,
  'kind' | 'name' | 'portion' | 'kcal' | 'proteinG' | 'carbsG' | 'fatG'
>;

const TITLE = 'Quick add';

const NUMBERS = ['kcal', 'proteinG', 'carbsG', 'fatG'] as const;
export type QuickNumber = (typeof NUMBERS)[number];

/** A typed number, or nothing. Half the world types 7,5. */
function read(text: string): number | undefined {
  const typed = text.trim().replace(',', '.');
  return /^(\d+\.?\d*|\.\d+)$/.test(typed) ? Number(typed) : undefined;
}

/** Which numbers are missing, in the order the sheet asks for them. */
export function blanksIn(form: QuickForm): QuickNumber[] {
  return NUMBERS.filter(key => read(form[key]) === undefined);
}

/** The quick add, or `undefined` while a number is missing. */
export function quickFrom(form: QuickForm): Quick | undefined {
  const [kcal, proteinG, carbsG, fatG] = NUMBERS.map(key => read(form[key]));
  if (kcal === undefined || proteinG === undefined || carbsG === undefined || fatG === undefined) {
    return undefined;
  }
  const name = form.name.trim();
  return {
    kind: 'quick',
    name: name || TITLE,
    // The line under the name on Today. With no name the title says it already.
    portion: name ? TITLE : '',
    kcal: Math.round(kcal),
    proteinG,
    carbsG,
    fatG,
  };
}

/** The sheet, filled in from one already logged. */
export function asForm(entry: DiaryEntry): QuickForm {
  return {
    kcal: String(entry.kcal),
    proteinG: String(entry.proteinG),
    carbsG: String(entry.carbsG),
    fatG: String(entry.fatG),
    // A name nobody typed is not put in the box as though they had.
    name: entry.portion === '' ? '' : entry.name,
  };
}

const WORD: Record<QuickNumber, string> = {
  kcal: 'calories',
  proteinG: 'protein',
  carbsG: 'carbs',
  fatG: 'fat',
};

/** 'Carbs and fat are still blank. Type 0 if there is none.' */
export function blanksNote(blanks: QuickNumber[]): string | undefined {
  if (blanks.length === 0) {
    return undefined;
  }
  const words = blanks.map(key => WORD[key]);
  const list =
    words.length === 1 ? words[0] : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`;
  const [only] = blanks;
  const plural = blanks.length > 1 || only === 'kcal' || only === 'carbsG';
  const said = `${list[0].toUpperCase()}${list.slice(1)} ${plural ? 'are' : 'is'} still blank.`;
  if (blanks.includes('kcal')) {
    return said;
  }
  return `${said} Type 0 if there ${blanks.length === 1 && plural ? 'are' : 'is'} none.`;
}

/** Labels round, and fibre and alcohol count differently, so near enough is enough. */
const SHARE_OUT = 0.2;
const KCAL_OUT = 30;

/** What the macros come to, when that is well away from the calories typed. */
export function macrosComeTo(form: QuickForm): number | undefined {
  const quick = quickFrom(form);
  if (quick === undefined) {
    return undefined;
  }
  const from = Math.round(quick.proteinG * 4 + quick.carbsG * 4 + quick.fatG * 9);
  const out = Math.abs(from - quick.kcal);
  return out > KCAL_OUT && out > quick.kcal * SHARE_OUT ? from : undefined;
}

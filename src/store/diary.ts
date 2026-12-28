import type {DiaryEntry} from '../domain/diary';

/**
 * Where the diary is kept.
 *
 * Separate from `SetupStore` rather than folded into it, because the two have
 * nothing in common but the word "store": setup is one small record written
 * once, a diary is an append-only log that grows for as long as the app is
 * used. Sharing a storage strategy would suit one of them and not the other.
 *
 * `read` hands back everything rather than one day's worth. Today needs one
 * day, but the starter rows look across all history and the week note across
 * seven days — so the whole log is what the domain actually asks for.
 */
export type DiaryStore = {
  read: () => Promise<DiaryEntry[]>;
  add: (entry: DiaryEntry) => Promise<void>;
  remove: (id: string) => Promise<void>;
  /** Change one entry, where it stands. Rejects when it is no longer there. */
  update: (entry: DiaryEntry) => Promise<void>;
  /** Put an entry back at a place in the log, which is what undo needs. */
  insert: (entry: DiaryEntry, at: number) => Promise<void>;
  /** Several in one write: all of them are saved, or none is. */
  addAll: (entries: DiaryEntry[]) => Promise<void>;
  removeAll: (ids: string[]) => Promise<void>;
  /**
   * The same answer as `read`, without the wait, for a store that can give one.
   * `undefined` means *cannot answer*, not *nothing logged* — see `SetupStore`.
   */
  peek?: () => DiaryEntry[] | undefined;
};

/**
 * The log with one entry swapped, for every store to share. An entry that has
 * gone is refused rather than added: the caller is holding a row that no
 * longer exists, and saving it would bring back something deleted.
 */
export function replaced(entries: DiaryEntry[], entry: DiaryEntry): DiaryEntry[] {
  if (!entries.some(e => e.id === entry.id)) {
    throw new Error('That entry is no longer in the diary');
  }
  return entries.map(e => (e.id === entry.id ? entry : e));
}

/** The log with an entry at `at`. */
export function inserted(entries: DiaryEntry[], entry: DiaryEntry, at: number): DiaryEntry[] {
  return [...entries.slice(0, at), entry, ...entries.slice(at)];
}

/**
 * Whether a value read back out is an entry we can count.
 *
 * A record that parses is not yet one worth adding to a day's total: a missing
 * `kcal` would silently read as a day under budget, which is a worse failure
 * than dropping the row.
 */
export function isEntry(value: unknown): value is DiaryEntry {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const e = value as Partial<DiaryEntry>;
  return (
    typeof e.id === 'string' &&
    typeof e.date === 'string' &&
    typeof e.name === 'string' &&
    typeof e.portion === 'string' &&
    typeof e.kcal === 'number' &&
    typeof e.proteinG === 'number' &&
    typeof e.carbsG === 'number' &&
    typeof e.fatG === 'number' &&
    typeof e.meal === 'string'
  );
}

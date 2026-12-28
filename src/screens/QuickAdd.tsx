import React, {useEffect, useState} from 'react';
import {Keyboard, Pressable, Text, View} from 'react-native';
import SheetPage, {DeleteButton, Problem} from '../ui/SheetPage';
import {useAttempt} from '../ui/useAttempt';
import {Button, Field, Segmented} from '../ui';
import {MEALS} from '../domain/day';
import type {MealName} from '../domain/day';
import type {DiaryEntry} from '../domain/diary';
import {asForm, blanksIn, blanksNote, EMPTY_QUICK, macrosComeTo, quickFrom} from '../domain/quick';
import type {Quick, QuickForm, QuickNumber} from '../domain/quick';
import {withThousands} from '../lib/format';
import {type as type_, useTheme} from '../theme';

import {quickAdd as styles} from '../styles';

const MACROS = [
  {key: 'proteinG', label: 'PROTEIN'},
  {key: 'carbsG', label: 'CARBS'},
  {key: 'fatG', label: 'FAT'},
] as const;

/** Calories and macros with no food behind them: a new one, or one already logged. */
export default function QuickAdd({
  entry,
  meal: startsOn,
  when = 'today',
  onSave,
  onDelete,
  onClose,
}: {
  /** One already logged, to change. Without it this is a new one. */
  entry?: DiaryEntry;
  meal: MealName;
  /** 'today', or 'on 13 September' for a past day. */
  when?: string;
  /** Rejects when it could not be saved, and this sheet says so. */
  onSave?: (quick: Quick, meal: MealName) => Promise<void>;
  onDelete?: () => Promise<void>;
  onClose?: () => void;
}) {
  const t = useTheme();
  const [opened] = useState<QuickForm>(() => (entry ? asForm(entry) : EMPTY_QUICK));
  const [form, setForm] = useState(opened);
  const [meal, setMeal] = useState(startsOn);
  const [focus, setFocus] = useState<string | undefined>(entry ? undefined : 'kcal');
  const {failed, attempt} = useAttempt<'save' | 'delete'>();

  // Android can close the keyboard and leave the box focused, with no blur.
  useEffect(() => {
    const closed = Keyboard.addListener('keyboardDidHide', () => setFocus(undefined));
    return () => closed.remove();
  }, []);

  const quick = quickFrom(form);
  const blanks = blanksIn(form);
  const comesTo = macrosComeTo(form);
  const changed =
    meal !== startsOn || (Object.keys(form) as (keyof QuickForm)[]).some(k => form[k] !== opened[k]);

  // Nobody is told off for a box they have not reached: it waits for a second
  // number, or for the keyboard to close on the first.
  const filled = 4 - blanks.length;
  const nag = filled > 1 || (filled === 1 && focus === undefined);

  const field = (key: keyof QuickForm, label: string) => ({
    label,
    value: form[key],
    onChangeText: (next: string) => setForm(current => ({...current, [key]: next})),
    focused: focus === key,
    onFocus: () => setFocus(key),
    onBlur: () => setFocus(current => (current === key ? undefined : current)),
    shape: 'sheet' as const,
  });
  const number = (key: QuickNumber, label: string, suffix: string) => {
    const missing = nag && blanks.includes(key);
    return (
      <Field
        key={key}
        {...field(key, label)}
        suffix={suffix}
        placeholder={missing ? 'Blank' : '0'}
        invalid={missing}
        keyboardType="decimal-pad"
        autoFocus={key === 'kcal' && entry === undefined}
      />
    );
  };

  const note = nag ? blanksNote(blanks) : undefined;

  return (
    <SheetPage
      title={entry?.name ?? 'Quick add'}
      sub={
        entry === undefined
          ? 'Just the numbers, with no food attached'
          : [entry.portion, `logged to ${entry.meal} ${when}`].filter(Boolean).join(' · ')
      }
      onClose={onClose}>
      <View style={styles.calories}>{number('kcal', 'CALORIES', 'kcal')}</View>
      <View style={styles.macros}>{MACROS.map(m => number(m.key, m.label, 'g'))}</View>

      {note ? <Problem>{note}</Problem> : null}
      {comesTo !== undefined && quick !== undefined ? (
        <View style={[styles.clash, {backgroundColor: t.caveat.bg}]}>
          <Text style={[styles.clashText, {color: t.caveat.text}]}>
            {`Those macros come to about ${withThousands(comesTo)} kcal, not ${withThousands(
              quick.kcal,
            )}. Worth a check, though you can save it as it is.`}
          </Text>
          <Pressable
            onPress={() => setForm(current => ({...current, kcal: String(comesTo)}))}
            accessibilityRole="button"
            hitSlop={8}>
            <Text style={[styles.clashAction, {color: t.text}]}>
              {`Use ${withThousands(comesTo)} kcal`}
            </Text>
          </Pressable>
        </View>
      ) : null}

      <View style={styles.name}>
        <Field {...field('name', 'NAME')} placeholder="Optional, such as Lunch out" />
      </View>

      <Text style={[type_.label, styles.label, {color: t.textMuted}]}>MEAL</Text>
      <Segmented options={MEALS} value={meal} onChange={name => setMeal(name as MealName)} />

      {failed ? (
        <Problem>
          {failed === 'delete'
            ? 'That did not delete, so it is still in your diary.'
            : entry
            ? 'That did not save, so nothing has changed. Your edit is still here.'
            : 'That did not save, so nothing was added. Your numbers are still here.'}
        </Problem>
      ) : null}

      <View style={styles.actions}>
        <Button
          label={
            failed === 'save'
              ? 'Try again'
              : entry === undefined
              ? `Add to ${meal.toLowerCase()}`
              : changed
              ? 'Save changes'
              : 'No changes yet'
          }
          sub={entry === undefined && quick ? `${withThousands(quick.kcal)} kcal` : undefined}
          disabled={quick === undefined || (entry !== undefined && !changed)}
          onPress={() => {
            attempt('save', onSave && quick ? () => onSave(quick, meal) : undefined);
          }}
        />
        {entry ? (
          <DeleteButton
            label={when === 'today' ? 'Delete from today' : 'Delete from this day'}
            onPress={() => {
              attempt('delete', onDelete);
            }}
          />
        ) : null}
      </View>
    </SheetPage>
  );
}

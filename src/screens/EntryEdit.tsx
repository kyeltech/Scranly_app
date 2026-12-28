import React, {useState} from 'react';
import {Text, View} from 'react-native';
import SheetPage, {DeleteButton, Problem} from '../ui/SheetPage';
import {useAttempt} from '../ui/useAttempt';
import AmountPicker from '../ui/AmountPicker';
import {Button, Note, Segmented} from '../ui';
import {MEALS} from '../domain/day';
import type {MealName} from '../domain/day';
import type {DiaryEntry} from '../domain/diary';
import {amountsFor, measureOf, withAmount} from '../domain/logged';
import {withThousands} from '../lib/format';
import {type as type_, useTheme} from '../theme';

import {entryEdit as styles} from '../styles';

/** One place, and none where it is whole. For reading only: the entry keeps the rest. */
const grams = (g: number) => String(Math.round(g * 10) / 10);

/**
 * Something already logged, to be changed or taken out.
 *
 * Over Today rather than instead of it.
 */
export default function EntryEdit({
  entry,
  when,
  onSave,
  onDelete,
  onClose,
}: {
  entry: DiaryEntry;
  /** 'today', or 'on 13 September' for a past day. */
  when: string;
  /** Rejects when it could not be saved, and this screen says so. */
  onSave?: (next: DiaryEntry) => Promise<void>;
  onDelete?: () => Promise<void>;
  onClose?: () => void;
}) {
  const t = useTheme();
  const measure = measureOf(entry);
  const [amount, setAmount] = useState(measure?.value ?? 0);
  const [meal, setMeal] = useState<MealName>(entry.meal);
  const {failed, attempt} = useAttempt<'save' | 'delete'>();

  // No known weight: the amount cannot move, and the rest still can.
  const weighed = measure === undefined ? entry : withAmount(entry, amount);
  const next = weighed === undefined ? undefined : meal === entry.meal ? weighed : {...weighed, meal};
  const changed = next !== undefined && next !== entry;
  const showing = next ?? {...entry, kcal: 0, proteinG: 0, carbsG: 0, fatG: 0};

  return (
    <SheetPage
      title={entry.name}
      sub={[entry.brand, `logged to ${entry.meal} ${when}`].filter(Boolean).join(' · ')}
      onClose={onClose}>
      {measure === undefined ? (
        <View style={styles.caveat}>
          <Note tone="caveat">
            This food never said what it weighs, so the amount can’t be worked out. You can move
            it, delete it, or log it again.
          </Note>
        </View>
      ) : (
        <AmountPicker
          value={amount}
          onChange={setAmount}
          presets={amountsFor(measure.value)}
          ml={measure.unit === 'ml'}
        />
      )}

      <Text style={[type_.label, styles.label, {color: t.textMuted}]}>MEAL</Text>
      <Segmented options={MEALS} value={meal} onChange={name => setMeal(name as MealName)} />

      <View style={styles.liveRow}>
        <Text style={[styles.live, {color: t.text}]}>{withThousands(showing.kcal)}</Text>
        <Text style={[type_.caption, {color: t.textMuted}]}>
          {`kcal · P ${grams(showing.proteinG)} · C ${grams(showing.carbsG)} · F ${grams(showing.fatG)}`}
        </Text>
      </View>
      {showing.kcal !== entry.kcal ? (
        <Text style={[type_.caption, {color: t.textMuted}]}>
          {`Was ${withThousands(entry.kcal)} kcal`}
        </Text>
      ) : null}

      {failed ? (
        <Problem>
          {failed === 'save'
            ? 'That did not save, so nothing has changed. Your edit is still here.'
            : 'That did not delete, so it is still in your diary.'}
        </Problem>
      ) : null}

      <View style={styles.actions}>
        <Button
          label={
            next === undefined
              ? 'Choose an amount'
              : !changed
              ? 'No changes yet'
              : failed === 'save'
              ? 'Try again'
              : 'Save changes'
          }
          disabled={!changed}
          onPress={() => {
            attempt('save', onSave && next ? () => onSave(next) : undefined);
          }}
        />
        <DeleteButton
          label={when === 'today' ? 'Delete from today' : 'Delete from this day'}
          onPress={() => {
            attempt('delete', onDelete);
          }}
        />
      </View>
    </SheetPage>
  );
}

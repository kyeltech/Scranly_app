import React, {useState} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import Sheet from '../ui/Sheet';
import AmountPicker from '../ui/AmountPicker';
import {Button, Note, Segmented} from '../ui';
import {Bin, Close} from '../ui/icons';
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
 * Over Today rather than instead of it. The sheet closes only once the store
 * has agreed: closing first and failing after would show a day that is not the
 * one on disk.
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
  const [failed, setFailed] = useState<'save' | 'delete' | undefined>();
  const [busy, setBusy] = useState(false);

  // No known weight: the amount cannot move, and the rest still can.
  const weighed = measure === undefined ? entry : withAmount(entry, amount);
  const next = weighed === undefined ? undefined : meal === entry.meal ? weighed : {...weighed, meal};
  const changed = next !== undefined && next !== entry;
  const showing = next ?? {...entry, kcal: 0, proteinG: 0, carbsG: 0, fatG: 0};

  const attempt = async (what: 'save' | 'delete', act: (() => Promise<void>) | undefined) => {
    // A second tap while the first is still being written would do it twice.
    if (act === undefined || busy) {
      return;
    }
    setBusy(true);
    setFailed(undefined);
    try {
      await act();
    } catch {
      setFailed(what);
    }
    setBusy(false);
  };

  return (
    <View style={styles.scrim}>
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel={`Close ${entry.name}`}
      />
      <Sheet lift>
        <View style={styles.head}>
          <Text style={[styles.title, {color: t.text}]}>{entry.name}</Text>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Close"
            style={[styles.close, {backgroundColor: t.fill}]}>
            <Close colour={t.text} size={14} />
          </Pressable>
        </View>
        <Text style={[type_.caption, {color: t.textMuted}]}>
          {[entry.brand, `logged to ${entry.meal} ${when}`].filter(Boolean).join(' · ')}
        </Text>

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
          <View
            accessibilityLiveRegion="polite"
            style={[styles.failed, {backgroundColor: t.verdict.fast}]}>
            <Text style={[styles.failedText, {color: t.text}]}>
              {failed === 'save'
                ? 'That did not save, so nothing has changed. Your edit is still here.'
                : 'That did not delete, so it is still in your diary.'}
            </Text>
          </View>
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
          <Pressable
            onPress={() => {
              attempt('delete', onDelete);
            }}
            accessibilityRole="button"
            style={[styles.delete, {backgroundColor: t.verdict.fast}]}>
            <Bin colour={t.status.over} size={16} />
            <Text style={[type_.bodyStrong, {color: t.status.over}]}>
              {when === 'today' ? 'Delete from today' : 'Delete from this day'}
            </Text>
          </Pressable>
        </View>
      </Sheet>
    </View>
  );
}

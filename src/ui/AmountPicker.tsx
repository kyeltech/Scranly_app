import React, {useState} from 'react';
import {Pressable, Text, TextInput, View} from 'react-native';
import {Segmented} from './index';
import {Plus} from './icons';
import {useTheme} from '../theme';

import {portionEdit as styles} from '../styles';

const GRAMS_PER_OUNCE = 28.3495;

type Unit = 'Grams' | 'Ounces' | 'Pieces';

/**
 * Grams are what the app stores and the diary logs. The other two are ways of
 * saying the same amount: an ounce is a fixed weight, a piece is whatever the
 * pack calls a serving — so Pieces is only offered when a pack states one.
 * Without that, a piece of yoghurt means nothing.
 */
const sizeOf = (unit: Unit, pieceG: number | undefined): number =>
  unit === 'Ounces' ? GRAMS_PER_OUNCE : unit === 'Pieces' ? (pieceG ?? 0) : 1;

/** What the stepper moves by, in the unit on screen. */
const stepOf = (unit: Unit): number => (unit === 'Grams' ? 5 : 0.5);

/** Grams are whole; a half ounce or half a pot is not, so those keep a decimal. */
const show = (value: number, unit: Unit): string =>
  unit === 'Grams'
    ? String(Math.round(value))
    : String(Math.round(value * 10) / 10).replace(/\.0$/, '');

/**
 * Only a number. A number pad still offers a minus and a paste, and the
 * decimal pad a second dot.
 */
const cleaned = (text: string, unit: Unit): string => {
  const kept = text.replace(unit === 'Grams' ? /[^0-9]/g : /[^0-9.]/g, '');
  const [whole, ...rest] = kept.split('.');
  return rest.length > 0 ? `${whole}.${rest.join('')}` : whole;
};

/**
 * How much: the figure, the stepper, the one-tap amounts and the units.
 *
 * One control for the two screens that ask, a portion about to be logged and
 * one that already was.
 *
 * `onChange` is told as each digit is typed, not when the field closes: an
 * iPhone's number pad has no Done key and tapping a button does not close it,
 * so waiting for the field to close saved the number that was there before.
 */
export default function AmountPicker({
  value,
  onChange,
  presets,
  pieceG,
  ml = false,
}: {
  /** Grams, or millilitres where `ml` says so. */
  value: number;
  onChange: (next: number) => void;
  presets: number[];
  /** What the pack calls one serving. Absent, there is no Pieces tab. */
  pieceG?: number;
  /** A drink. It has no weight to turn into ounces, so there are no units. */
  ml?: boolean;
}) {
  const t = useTheme();
  const [unit, setUnit] = useState<Unit>('Grams');
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState('');
  /** What an emptied field falls back to: the amount before it was opened. */
  const [before, setBefore] = useState(value);

  // A piece is the pack's serving. No serving, no pieces — see sizeOf.
  const units: Unit[] = pieceG ? ['Grams', 'Ounces', 'Pieces'] : ['Grams', 'Ounces'];
  const size = sizeOf(unit, pieceG);
  const step = stepOf(unit);
  /** Short form beside the figure. 'pcs' rather than 'Pieces', which is a tab. */
  const label = ml ? 'ml' : unit === 'Grams' ? 'g' : unit === 'Ounces' ? 'oz' : 'pcs';

  const openKeyboard = () => {
    setDraft(show(value / size, unit));
    setBefore(value);
    setTyping(true);
  };

  const type = (text: string) => {
    setDraft(text);
    const digits = cleaned(text, unit);
    const typed = Number(digits);
    // An empty field is how you start typing, not a request for no portion.
    onChange(digits !== '' && Number.isFinite(typed) ? Math.round(typed * size) : before);
  };

  /** Settle on an amount, and close the field if it was open. */
  const settle = (next: number) => {
    onChange(next);
    setTyping(false);
  };

  /** Switching unit changes the words, never the portion. */
  const changeUnit = (next: string) => {
    setTyping(false);
    setUnit(next as Unit);
  };

  return (
    <>
      <View style={styles.stepperRow}>
        <Pressable
          onPress={() => settle(Math.max(0, Math.round(value - step * size)))}
          accessibilityRole="button"
          accessibilityLabel="Less"
          style={[styles.stepper, {backgroundColor: t.fill}]}>
          <View style={[styles.minus, {backgroundColor: t.text}]} />
        </Pressable>
        {typing ? (
          <View style={styles.amount}>
            <TextInput
              testID="amount-input"
              value={draft}
              onChangeText={type}
              onSubmitEditing={() => setTyping(false)}
              onBlur={() => setTyping(false)}
              keyboardType={unit === 'Grams' ? 'number-pad' : 'decimal-pad'}
              returnKeyType="done"
              autoFocus
              selectTextOnFocus
              accessibilityLabel={ml ? 'Amount in millilitres' : `Amount in ${unit.toLowerCase()}`}
              style={[styles.figure, {color: t.text}]}
            />
            <Text style={[styles.unit, {color: t.textMuted}]}>{label}</Text>
          </View>
        ) : (
          <Pressable
            onPress={openKeyboard}
            accessibilityRole="button"
            accessibilityLabel="Edit amount"
            style={styles.amount}>
            <Text style={[styles.figure, {color: t.text}]}>{show(value / size, unit)}</Text>
            <Text style={[styles.unit, {color: t.textMuted}]}>{label}</Text>
          </Pressable>
        )}
        <Pressable
          onPress={() => settle(Math.round(value + step * size))}
          accessibilityRole="button"
          accessibilityLabel="More"
          style={[styles.stepper, {backgroundColor: t.fill}]}>
          <Plus colour={t.text} size={20} />
        </Pressable>
      </View>

      <View style={styles.presets}>
        {presets.map(preset => {
          const on = preset === value;
          return (
            <Pressable
              key={preset}
              onPress={() => settle(preset)}
              accessibilityRole="button"
              accessibilityState={{selected: on}}
              style={[styles.preset, {backgroundColor: on ? t.chipOnBg : t.fill}]}>
              <Text style={[styles.presetLabel, {color: on ? t.chipOnText : t.text}]}>
                {`${show(preset / size, unit)} ${label}`}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {ml ? null : (
        <View style={styles.units}>
          <Segmented options={units} value={unit} onChange={changeUnit} />
        </View>
      )}
    </>
  );
}

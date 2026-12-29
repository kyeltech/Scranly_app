import React, {useEffect, useRef, useState} from 'react';
import {Platform, Pressable, Text, TextInput, View} from 'react-native';
import {Segmented} from './index';
import {Plus} from './icons';
import {clockWords, dayWords, stepped, timeFrom, typedTime} from '../domain/fasting';
import {useTheme} from '../theme';

import {portionEdit as styles, timePicker} from '../styles';

const STEP = 5;
/** Held down, it goes a quarter of an hour at a time. */
const HELD_STEP = 15;
const HELD_MS = 120;

/**
 * A day and a time, without a library for it: the stepper the portions use, and
 * a field to type in.
 *
 * `onChange` is told as it is typed, like the amounts are, and told nothing
 * while what is there is not a whole time yet.
 */
export default function TimePicker({
  value,
  days,
  now,
  onChange,
}: {
  value: Date;
  /** The days it could be, oldest first. */
  days: Date[];
  now: Date;
  onChange: (next: Date | undefined) => void;
}) {
  const t = useTheme();
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState('');
  /** The value now, which a held button moves on from. */
  const at = useRef(value);
  at.current = value;
  const held = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  const letGo = () => {
    clearInterval(held.current);
    held.current = undefined;
  };
  useEffect(() => letGo, []);

  const settle = (next: Date) => {
    setTyping(false);
    at.current = next;
    onChange(next);
  };
  const hold = (minutes: number) => {
    letGo();
    held.current = setInterval(() => settle(stepped(at.current, minutes)), HELD_MS);
  };
  /** Closed on half a time: back to the last whole one, which is what is shown. */
  const close = () => {
    setTyping(false);
    onChange(at.current);
  };

  const words = clockWords(value);
  const step = (way: 1 | -1) => (
    <Pressable
      onPress={() => settle(stepped(value, way * STEP))}
      onLongPress={() => hold(way * HELD_STEP)}
      onPressOut={letGo}
      accessibilityRole="button"
      accessibilityLabel={way === 1 ? 'Five minutes later' : 'Five minutes earlier'}
      style={[styles.stepper, {backgroundColor: t.fill}]}>
      {way === 1 ? (
        <Plus colour={t.text} size={20} />
      ) : (
        <View style={[styles.minus, {backgroundColor: t.text}]} />
      )}
    </Pressable>
  );

  return (
    <>
      <View style={timePicker.days}>
        <Segmented
          options={days.map(day => dayWords(day, now))}
          value={dayWords(value, now)}
          onChange={name => {
            const day = days.find(one => dayWords(one, now) === name);
            if (day) {
              settle(timeFrom(day, value));
            }
          }}
        />
      </View>
      <View style={styles.stepperRow}>
        {step(-1)}
        {typing ? (
          <TextInput
            testID="time-input"
            value={draft}
            onChangeText={text => {
              setDraft(text);
              onChange(typedTime(text, at.current));
            }}
            onSubmitEditing={close}
            onBlur={close}
            // Digits, a colon, and letters for am and pm.
            keyboardType={Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'default'}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            autoFocus
            selectTextOnFocus
            accessibilityLabel="Time"
            style={[styles.figure, timePicker.input, {color: t.text}]}
          />
        ) : (
          <Pressable
            onPress={() => {
              setDraft(words);
              setTyping(true);
            }}
            accessibilityRole="button"
            accessibilityLabel={`Edit time, ${words}`}
            style={[styles.amount, timePicker.time, {borderBottomColor: t.controlLine}]}>
            <Text style={[styles.figure, {color: t.text}]}>{words.slice(0, -2)}</Text>
            <Text style={[styles.unit, {color: t.textMuted}]}>{words.slice(-2)}</Text>
          </Pressable>
        )}
        {step(1)}
      </View>
    </>
  );
}

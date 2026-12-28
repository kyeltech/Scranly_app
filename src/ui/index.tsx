import React from 'react';
import {Pressable, Text, TextInput, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import type {ViewStyle} from 'react-native';
import {brand, type as type_, useTheme} from '../theme';
import {ChevronLeft, Info} from './icons';
import {KeyboardLift} from './KeyboardRoom';

import {kit as styles} from '../styles';
/**
 * Every screen's outermost view. It owns the safe-area insets, so no screen
 * draws under the status bar or the home indicator — the header row is the
 * navigation on Today, and behind the notch it cannot be tapped at all.
 */
export function Screen({
  children,
  insetBottom = true,
  lifts = false,
}: {
  children: React.ReactNode;
  /**
   * False when the screen's action bar is absolutely positioned over its
   * content, as Today's is. Absolute children are not reliably held inside
   * their parent's padding, so that screen clears the home indicator itself
   * with `useActionBarInset` — padding here as well would double it.
   */
  insetBottom?: boolean;
  /** For a screen that is typed on: the keyboard moves it up, button and all. */
  lifts?: boolean;
}) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const bottom = insetBottom ? insets.bottom : 0;
  const page = (
    <View
      style={[
        styles.screen,
        {backgroundColor: t.bg, paddingTop: insets.top, paddingBottom: bottom},
      ]}>
      {children}
    </View>
  );
  return lifts ? (
    <KeyboardLift style={[styles.screen, {backgroundColor: t.bg}]}>{page}</KeyboardLift>
  ) : (
    page
  );
}

/**
 * How much an action bar pinned to the bottom must pad below itself: the home
 * indicator where there is one, and the design's own 12 where there is not.
 */
export function useActionBarInset() {
  return Math.max(useSafeAreaInsets().bottom, 12);
}

/** The screen's title row: a round back button, a title, and an optional right slot. */
export function Header({
  title,
  onBack,
  right,
  overline,
}: {
  title: string;
  onBack?: () => void;
  right?: React.ReactNode;
  overline?: string;
}) {
  const t = useTheme();
  return (
    <View style={styles.header}>
      {onBack ? (
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Back"
          style={[styles.round, {backgroundColor: t.fill}]}>
          <ChevronLeft colour={t.text} size={17} />
        </Pressable>
      ) : null}
      <View style={styles.headerText}>
        {overline ? (
          <Text style={[styles.overline, {color: t.textMuted}]}>{overline}</Text>
        ) : null}
        <Text style={[type_.sectionTitle, {color: t.text}]}>{title}</Text>
      </View>
      {right}
    </View>
  );
}

export function Button({
  label,
  sub,
  onPress,
  variant = 'primary',
  icon,
  disabled = false,
}: {
  label: string;
  sub?: string;
  onPress?: () => void;
  variant?: 'primary' | 'ghost' | 'ink';
  icon?: React.ReactNode;
  /**
   * Nothing for it to do yet. Drawn as a surface rather than lime, because a
   * lime button that does nothing is the same lie as a "Try again" that cannot
   * work — and said out loud to a screen reader, not only in the colour.
   */
  disabled?: boolean;
}) {
  const t = useTheme();
  const bg = disabled
    ? t.fill
    : variant === 'primary'
    ? brand.lime
    : variant === 'ink'
    ? t.secondaryButton.bg
    : t.fill;
  const fg = disabled
    ? t.textFaint
    : variant === 'primary'
    ? brand.onLime
    : variant === 'ink'
    ? t.secondaryButton.fg
    : t.text;
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{disabled}}
      style={[styles.button, {backgroundColor: bg}]}>
      {icon}
      <Text style={[type_.bodyStrong, {color: fg}]}>{label}</Text>
      {sub ? <Text style={[styles.buttonSub, {color: fg}]}>{sub}</Text> : null}
    </Pressable>
  );
}

/** A row of mutually exclusive choices. */
export function Segmented({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string;
  onChange?: (option: string) => void;
}) {
  const t = useTheme();
  return (
    <View style={styles.segmented}>
      {options.map(option => {
        const on = option === value;
        return (
          <Pressable
            key={option}
            onPress={() => onChange?.(option)}
            accessibilityRole="button"
            accessibilityState={{selected: on}}
            style={[
              styles.segment,
              {backgroundColor: on ? t.chipOnBg : t.fill},
            ]}>
            <Text
              style={[styles.segmentLabel, {color: on ? t.chipOnText : t.text}]}>
              {option}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/**
 * The three shapes the boards use for an input box. They differ because the
 * screens do: a weight you read at a glance is not a macro you tap in.
 *
 *   stat    50 high, value 17 semibold — About you, Goal
 *   sheet   50 high, value 17 bold     — Quick add
 *   form    48 high, value 16 regular — Create a food's name, brand, serving
 *   compact 46 high, value 16 regular — Create a food's three macros
 */
const FIELD_SHAPE = {
  stat: {height: 50, radius: 13, pad: 14, value: 17, weight: '600' as const, suffix: 14},
  sheet: {height: 50, radius: 13, pad: 13, value: 17, weight: '700' as const, suffix: 14},
  form: {height: 48, radius: 13, pad: 14, value: 16, weight: '400' as const, suffix: 14},
  compact: {height: 46, radius: 12, pad: 12, value: 16, weight: '400' as const, suffix: 13},
};

export type FieldShape = keyof typeof FIELD_SHAPE;

/** A labelled input. Typing into it is the point — see AboutYou and CreateFood. */
export function Field({
  label,
  value,
  onChangeText,
  suffix,
  placeholder,
  keyboardType = 'default',
  shape = 'stat',
  emphasis = false,
  focused = false,
  invalid = false,
  autoFocus,
  onFocus,
  onBlur,
  style,
}: {
  label: string;
  value?: string;
  onChangeText?: (next: string) => void;
  suffix?: string;
  placeholder?: string;
  keyboardType?: 'default' | 'numeric' | 'decimal-pad';
  shape?: FieldShape;
  /** The one field the screen cannot do without — a lime ring round it. */
  emphasis?: boolean;
  /** An outline while it is being typed in, on the screens that draw one. */
  focused?: boolean;
  /** Still needs something. Red, and the words beside it say what. */
  invalid?: boolean;
  autoFocus?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
  style?: ViewStyle;
}) {
  const t = useTheme();
  const box = FIELD_SHAPE[shape];
  const edge = invalid ? t.status.over : focused ? t.text : 'transparent';
  return (
    <View style={[styles.field, style]}>
      <Text style={[type_.label, {color: invalid ? t.status.over : t.textMuted}]}>{label}</Text>
      <View
        style={[
          styles.fieldBox,
          {
            height: box.height,
            borderRadius: box.radius,
            paddingHorizontal: box.pad,
            backgroundColor: emphasis ? t.verdict.ok : t.fill,
          },
          emphasis ? styles.fieldRing : null,
          shape === 'sheet' ? [styles.fieldEdge, {borderColor: edge}] : null,
        ]}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={t.textFaint}
          keyboardType={keyboardType}
          accessibilityLabel={label}
          autoFocus={autoFocus}
          onFocus={onFocus}
          onBlur={onBlur}
          style={[
            styles.fieldValue,
            {color: t.text, fontSize: box.value},
            emphasis ? styles.fieldValueRequired : {fontWeight: box.weight},
            // The hint is not an answer, so it is not set as heavily as one.
            shape === 'sheet' && !value ? styles.fieldHint : null,
          ]}
        />
        {suffix ? (
          <Text style={[type_.caption, {fontSize: box.suffix, color: t.textMuted}]}>
            {suffix}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

/** Same box, but for a closed set of two — tapping it swaps the value. */
export function ChoiceField({
  label,
  value,
  onPress,
  style,
}: {
  label: string;
  value: string;
  onPress?: () => void;
  style?: ViewStyle;
}) {
  const t = useTheme();
  return (
    <View style={[styles.field, style]}>
      <Text style={[type_.label, {color: t.textMuted}]}>{label}</Text>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={[
          styles.fieldBox,
          {
            height: FIELD_SHAPE.stat.height,
            borderRadius: FIELD_SHAPE.stat.radius,
            paddingHorizontal: FIELD_SHAPE.stat.pad,
            backgroundColor: t.fill,
          },
        ]}>
        <Text
          style={[
            styles.fieldValue,
            {
              color: t.text,
              fontSize: FIELD_SHAPE.stat.value,
              fontWeight: FIELD_SHAPE.stat.weight,
            },
          ]}>
          {value}
        </Text>
      </Pressable>
    </View>
  );
}

export function Note({
  children,
  tone = 'quiet',
  icon,
}: {
  children: string;
  /** quiet: a promise the app is making. caveat: an admission that a number is a guess. */
  tone?: 'quiet' | 'caveat';
  /**
   * Overrides the glyph. The quiet tone carries an info mark; the caveat tone
   * carries none, except where a board gives it one — the plate result does.
   */
  icon?: React.ReactNode;
}) {
  const t = useTheme();
  const caveat = tone === 'caveat';
  return (
    <View
      style={[
        styles.note,
        {backgroundColor: caveat ? t.caveat.bg : t.fill},
      ]}>
      {icon ?? (caveat ? null : <Info colour={t.status.under} size={15} />)}
      <Text
        style={[styles.noteText, {color: caveat ? t.caveat.text : t.textMuted}]}>
        {children}
      </Text>
    </View>
  );
}

/**
 * A titled block of prose — the weigh-in routine, and anything else that is
 * guidance rather than a caveat. No icon: the overline says what it is, and
 * the body is read at full strength, not as a footnote.
 */
export function Panel({label, children}: {label: string; children: string}) {
  const t = useTheme();
  return (
    <View style={[styles.panel, {backgroundColor: t.fill}]}>
      <Text style={[type_.label, {color: t.textMuted}]}>{label}</Text>
      <Text style={[styles.panelText, {color: t.text}]}>{children}</Text>
    </View>
  );
}

/** A text-only action beside a primary button. Never a status colour — those mean something. */
export function TextAction({label, onPress}: {label: string; onPress?: () => void}) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button">
      <Text style={[styles.textAction, {color: t.text}]}>{label}</Text>
    </Pressable>
  );
}

/** How far through a flow you are. */
export function Progress({step, of}: {step: number; of: number}) {
  const t = useTheme();
  return (
    <View style={styles.progress}>
      {Array.from({length: of}, (_, i) => (
        <View
          key={i}
          style={[
            styles.progressBar,
            {backgroundColor: i < step ? brand.lime : t.line},
          ]}
        />
      ))}
    </View>
  );
}


import React, {useState} from 'react';
import {Pressable, Text, TextInput, View} from 'react-native';
import Viewfinder from '../components/Viewfinder';
import {BarcodeCard} from '../components/subjects';
import Sheet from '../ui/Sheet';
import {Button, Segmented} from '../ui';
import {Plus} from '../ui/icons';
import {presetsFor} from '../readers/product';
import type {Product} from '../readers/product';
import {type as type_, useTheme} from '../theme';

import {portionEdit as styles} from '../styles';
/** Per gram, from the fixture's chicken thigh: 261 kcal at 150 g. */
const KCAL_PER_G = 261 / 150;

/** Per 100 g is what every label quotes, so it is where a pack with no stated serving starts. */
const PER_100 = 100;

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

export default function PortionEdit({
  product,
  name = 'Chicken thigh, grilled',
  guessG = 150,
  onClose,
  onSave,
}: {
  /**
   * The product the scan found. Everything the screen says about the food
   * comes from it — the name in the header, the calories, and the chips —
   * so that a scanned yoghurt cannot be labelled and counted as the chicken
   * this screen was drawn with. Absent on the photo path, which has no pack.
   */
  product?: Product;
  name?: string;
  guessG?: number;
  onClose?: () => void;
  onSave?: (grams: number) => void;
}) {
  const t = useTheme();
  const packG = product?.serving?.grams;
  const start = packG ?? (product ? PER_100 : guessG);
  const [grams, setGrams] = useState(start);
  const [unit, setUnit] = useState<Unit>('Grams');
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState('');

  // A piece is the pack's serving. No serving, no pieces — see sizeOf.
  const units: Unit[] = packG ? ['Grams', 'Ounces', 'Pieces'] : ['Grams', 'Ounces'];
  const size = sizeOf(unit, packG);
  const step = stepOf(unit);
  /** What is in the field, in grams. Nothing, while the field is empty. */
  const typedG = (): number | undefined => {
    const text = cleaned(draft, unit);
    const typed = Number(text);
    // An empty field is how you start typing, not a request for no portion.
    return text !== '' && Number.isFinite(typed) ? Math.round(typed * size) : undefined;
  };

  /**
   * The amount this screen means right now, typing or not. Everything that
   * reads the portion reads this: an iPhone's number pad has no Done key and
   * tapping a button does not close it, so waiting for the field to close
   * saved the number that was there before.
   */
  const amount = typing ? typedG() ?? grams : grams;
  /** The amount as the chosen unit counts it. Grams stay the stored truth. */
  const shown = amount / size;
  /** Short form beside the figure. 'pcs' rather than 'Pieces', which is a tab. */
  const label = unit === 'Grams' ? 'g' : unit === 'Ounces' ? 'oz' : 'pcs';

  // Open Food Facts quotes energy per 100 g, so that is what a gram costs.
  const kcalPerG = product ? product.kcal / 100 : KCAL_PER_G;
  const kcal = Math.round(amount * kcalPerG);
  const presets = presetsFor(product);
  const heading = product?.name ?? name;
  const caption = packG
    ? `The pack says ${packG} g`
    : product
      ? 'Per 100 g to start'
      : `The photo guessed ${guessG} g`;

  const openKeyboard = () => {
    setDraft(show(shown, unit));
    setTyping(true);
  };

  /** Settle on an amount, and close the field if it was open. */
  const settle = (next: number) => {
    setGrams(next);
    setTyping(false);
  };

  /** Switching unit changes the words, never the portion. */
  const changeUnit = (next: string) => {
    settle(amount);
    setUnit(next as Unit);
  };

  // The sheet goes over the picture, so it is passed rather than nested: the
  // viewfinder's children are what the camera is pointed at.
  const sheet = (
    <Sheet lift>
          <Text style={[type_.title, {color: t.text}]}>{heading}</Text>
          <Text style={[type_.caption, {color: t.textMuted}]}>{caption}</Text>
  
          <View style={styles.stepperRow}>
            <Pressable
              onPress={() => settle(Math.max(0, Math.round(amount - step * size)))}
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
                  onChangeText={setDraft}
                  onSubmitEditing={() => settle(amount)}
                  onBlur={() => settle(amount)}
                  keyboardType={unit === 'Grams' ? 'number-pad' : 'decimal-pad'}
                  returnKeyType="done"
                  autoFocus
                  selectTextOnFocus
                  accessibilityLabel={`Amount in ${unit.toLowerCase()}`}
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
                <Text style={[styles.figure, {color: t.text}]}>{show(shown, unit)}</Text>
                <Text style={[styles.unit, {color: t.textMuted}]}>{label}</Text>
              </Pressable>
            )}
            <Pressable
              onPress={() => settle(Math.round(amount + step * size))}
              accessibilityRole="button"
              accessibilityLabel="More"
              style={[styles.stepper, {backgroundColor: t.fill}]}>
              <Plus colour={t.text} size={20} />
            </Pressable>
          </View>
  
          <View style={styles.presets}>
            {presets.map(preset => {
              const on = preset === amount;
              const chip = `${show(preset / size, unit)} ${label}`;
              return (
                <Pressable
                  key={preset}
                  onPress={() => settle(preset)}
                  accessibilityRole="button"
                  accessibilityState={{selected: on}}
                  style={[styles.preset, {backgroundColor: on ? t.chipOnBg : t.fill}]}>
                  <Text
                    style={[styles.presetLabel, {color: on ? t.chipOnText : t.text}]}>
                    {chip}
                  </Text>
                </Pressable>
              );
            })}
          </View>
  
          <View style={styles.units}>
            <Segmented options={units} value={unit} onChange={changeUnit} />
          </View>
  
          {product === undefined ? (
            <View style={[styles.guide, {backgroundColor: t.fill}]}>
            <Text style={[type_.label, {color: t.textMuted}]}>IF YOU ARE GUESSING</Text>
            <Text style={[styles.guideText, {color: t.text}]}>
              One thigh, boneless ≈ 75 g{'\n'}Your palm, thickness included ≈ 120 g
              </Text>
            </View>
          ) : null}
  
          <View style={styles.liveRow}>
            <Text style={[styles.live, {color: t.text}]}>{String(kcal)}</Text>
            <Text style={[type_.caption, {color: t.textMuted}]}>kcal at this portion</Text>
          </View>
  
          <View style={styles.spacer} />
          <Button label="Save this portion" onPress={() => onSave?.(amount)} />
        </Sheet>
  );

  return (
    <Viewfinder title="Scan" onClose={onClose} scrim={0.62} sheet={sheet}>
      <BarcodeCard />
    </Viewfinder>
  );
}

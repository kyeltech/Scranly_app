import React, {useState} from 'react';
import {Text, View} from 'react-native';
import Viewfinder from '../components/Viewfinder';
import {BarcodeCard} from '../components/subjects';
import Sheet from '../ui/Sheet';
import AmountPicker from '../ui/AmountPicker';
import {Button} from '../ui';
import {presetsFor} from '../readers/product';
import type {Product} from '../readers/product';
import {type as type_, useTheme} from '../theme';

import {portionEdit as styles} from '../styles';
/** Per gram, from the fixture's chicken thigh: 261 kcal at 150 g. */
const KCAL_PER_G = 261 / 150;

/** Per 100 g is what every label quotes, so it is where a pack with no stated serving starts. */
const PER_100 = 100;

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
  const [amount, setAmount] = useState(start);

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

  // The sheet goes over the picture, so it is passed rather than nested: the
  // viewfinder's children are what the camera is pointed at.
  const sheet = (
    <Sheet lift>
          <Text style={[type_.title, {color: t.text}]}>{heading}</Text>
          <Text style={[type_.caption, {color: t.textMuted}]}>{caption}</Text>
  
          <AmountPicker
            value={amount}
            onChange={setAmount}
            presets={presets}
            pieceG={packG}
          />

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

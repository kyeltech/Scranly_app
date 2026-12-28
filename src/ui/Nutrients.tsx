import React from 'react';
import {Text, View} from 'react-native';
import type {MoreNutrition} from '../domain/food';
import {type as type_, useTheme} from '../theme';

import {nutrients as styles} from '../styles';

/**
 * Fibre, sugars, saturates and salt, for the amount on screen.
 *
 * A dash is a blank, never a zero: a pack that never stated its salt has not
 * said it has none.
 */
export default function Nutrients({
  fibreG,
  more = {},
}: {
  fibreG?: number;
  more?: MoreNutrition;
}) {
  const t = useTheme();
  // Salt keeps a second place, because packs state it in hundredths.
  const all: [short: string, name: string, value: number | undefined, places: number][] = [
    ['FIBRE', 'Fibre', fibreG, 1],
    ['SUGARS', 'Sugars', more.sugarsG, 1],
    ['SAT FAT', 'Saturated fat', more.satFatG, 1],
    ['SALT', 'Salt', more.saltG, 2],
  ];
  return (
    <View style={styles.row}>
      {all.map(([short, name, value, places]) => (
        <View
          key={short}
          accessible
          accessibilityLabel={`${name}, ${value === undefined ? 'not stated' : `${value.toFixed(places)} g`}`}
          style={[styles.one, {backgroundColor: t.fill}]}>
          <Text style={[styles.label, {color: t.textMuted}]}>{short}</Text>
          <Text style={[type_.figureSm, {color: value === undefined ? t.textMuted : t.text}]}>
            {value === undefined ? '—' : value.toFixed(places)}
          </Text>
        </View>
      ))}
    </View>
  );
}

import React from 'react';
import {Text, View} from 'react-native';
import {withThousands} from '../lib/format';
import {type as type_, useTheme} from '../theme';

import {totals as styles} from '../styles';

/** One place, and none where it is whole. For reading only. */
const grams = (g: number) => String(Math.round(g * 10) / 10);

/** '250 kcal · P 12 · C 37 · F 6'. */
export default function Totals({
  of,
}: {
  of: {kcal: number; proteinG: number; carbsG: number; fatG: number};
}) {
  const t = useTheme();
  return (
    <View style={styles.row}>
      <Text style={[styles.kcal, {color: t.text}]}>{withThousands(of.kcal)}</Text>
      <Text style={[type_.caption, {color: t.textMuted}]}>
        {`kcal · P ${grams(of.proteinG)} · C ${grams(of.carbsG)} · F ${grams(of.fatG)}`}
      </Text>
    </View>
  );
}

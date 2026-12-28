import React from 'react';
import {Pressable, Text, View} from 'react-native';
import {brand, type as type_, useTheme} from '../theme';
import {useActionBarInset} from './index';

import {undoBar as styles} from '../styles';

/**
 * What just happened, and the way back from it. It sits over the list and
 * above the action bar, so neither Scan nor Log food is covered by it.
 */
export default function UndoBar({
  message,
  action,
  onPress,
}: {
  message: string;
  action: string;
  onPress: () => void;
}) {
  const t = useTheme();
  const barInset = useActionBarInset();
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.bar, {backgroundColor: t.chipOnBg, bottom: barInset + 78}]}>
      <Text style={[type_.bodyStrong, styles.message, {color: t.chipOnText}]}>{message}</Text>
      <Pressable onPress={onPress} accessibilityRole="button" style={styles.action}>
        <Text style={[type_.bodyStrong, {color: brand.onLime}]}>{action}</Text>
      </Pressable>
    </View>
  );
}

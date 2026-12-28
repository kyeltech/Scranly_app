import React from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Sheet from './Sheet';
import {Bin, Close} from './icons';
import {type as type_, useTheme} from '../theme';

import {sheetPage as styles} from '../styles';

/**
 * A sheet that is a screen of its own, over the one it was opened from.
 *
 * It scrolls when it has to. Fields and a keyboard together are taller than a
 * small phone, and a sheet that ran off the top would hide the first of them.
 */
export default function SheetPage({
  title,
  sub,
  closes = title,
  onClose,
  children,
}: {
  title: string;
  sub?: string;
  /** What tapping outside closes, for somebody who cannot see that it is outside. */
  closes?: string;
  onClose?: () => void;
  children: React.ReactNode;
}) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.scrim, {paddingTop: insets.top}]}>
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel={`Close ${closes}`}
      />
      <Sheet lift>
        <View style={styles.head}>
          <View style={styles.words}>
            <Text style={[styles.title, {color: t.text}]}>{title}</Text>
            {sub ? <Text style={[type_.caption, {color: t.textMuted}]}>{sub}</Text> : null}
          </View>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Close"
            style={[styles.close, {backgroundColor: t.fill}]}>
            <Close colour={t.text} size={14} />
          </Pressable>
        </View>
        <ScrollView
          style={styles.body}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}>
          {children}
        </ScrollView>
      </Sheet>
    </View>
  );
}

/** Something that did not work, or is still missing. Read out when it appears. */
export function Problem({children}: {children: string}) {
  const t = useTheme();
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.problem, {backgroundColor: t.verdict.fast}]}>
      <Text style={[styles.problemText, {color: t.text}]}>{children}</Text>
    </View>
  );
}

/** Red on a pale ground, not a red slab: it can be undone. */
export function DeleteButton({label, onPress}: {label: string; onPress: () => void}) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={[styles.delete, {backgroundColor: t.verdict.fast}]}>
      <Bin colour={t.status.over} size={16} />
      <Text style={[type_.bodyStrong, {color: t.status.over}]}>{label}</Text>
    </Pressable>
  );
}

import React from 'react';
import {KeyboardAvoidingView, Platform, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useTheme} from '../theme';

import {sheet as styles} from '../styles';
/**
 * The panel that rises over the camera. It hugs its content by default; `tall`
 * is for the two results that carry a scrolling list — the plate and the label
 * — and lets the sheet take most of the screen without ever covering the header.
 *
 * `lift` is for a sheet with a field in it. The panel is pinned to the bottom
 * of the screen, so a keyboard opens straight over it and hides the very thing
 * being typed into. The rest of the app solves this with
 * `automaticallyAdjustKeyboardInsets` on a scroll view; a sheet does not
 * scroll, so it is padded out of the keyboard's way instead.
 */
export default function Sheet({
  children,
  tall = false,
  lift = false,
}: {
  children: React.ReactNode;
  tall?: boolean;
  lift?: boolean;
}) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const panel = (
    <View
      testID="sheet"
      style={[
        styles.sheet,
        tall ? styles.tall : null,
        lift ? styles.shrinks : null,
        {
          backgroundColor: t.bg,
          borderTopColor: t.line,
          // The sheet's own button sits above the home indicator, not in it.
          paddingBottom: Math.max(insets.bottom, 14),
        },
      ]}>
      <View style={[styles.grab, {backgroundColor: t.controlLine}]} />
      {children}
    </View>
  );

  if (!lift) {
    return panel;
  }

  return (
    <KeyboardAvoidingView
      testID="sheet-lift"
      // Android resizes the window itself; padding on top of that double-counts.
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.lift}>
      {panel}
    </KeyboardAvoidingView>
  );
}

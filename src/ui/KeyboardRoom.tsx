import React, {useRef} from 'react';
import {Keyboard, KeyboardAvoidingView, ScrollView, TextInput} from 'react-native';
import type {ScrollViewProps, StyleProp, ViewStyle} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {reveal} from '../lib/reveal';
import {useCardTop} from './Card';

/**
 * Making room for the keyboard, once, for both platforms.
 *
 * Android used to shrink the window by itself. Drawn edge to edge, which is the
 * rule from Android 15, it does not: the keyboard goes over the top of whatever
 * is there. So everything that can be typed on is lifted out of its way here.
 */
export function KeyboardLift({
  style,
  children,
}: {
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) {
  // What is inside already clears the home indicator, which the keyboard is now
  // covering. All but the 12 that keeps a button off the keys is given back.
  const spare = Math.max(useSafeAreaInsets().bottom - 12, 0);
  // The keyboard is measured from the top of the window, and this from the top
  // of the card it may be in.
  const down = useCardTop();
  return (
    <KeyboardAvoidingView
      testID="keyboard-lift"
      behavior="padding"
      keyboardVerticalOffset={down - spare}
      style={style}>
      {children}
    </KeyboardAvoidingView>
  );
}

/**
 * A page of fields. When the keyboard takes some of it away, the box being
 * typed in is scrolled back into what is left.
 */
export function FormScroll({
  covered = 0,
  children,
  ...rest
}: ScrollViewProps & {
  /** How much of the bottom has the page's own button laid over it. */
  covered?: number;
}) {
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const offset = useRef(0);
  const height = useRef(0);

  const resized = (next: number) => {
    const shrank = next < height.current;
    height.current = next;
    const box = TextInput.State.currentlyFocusedInput();
    const page = scroll.current?.getInnerViewRef();
    if (!shrank || !box || !page) {
      return;
    }
    box.measureLayout(
      page as unknown as Parameters<typeof box.measureLayout>[0],
      (_left, top, _width, tall) => {
        const y = reveal({top, height: tall}, {offset: offset.current, height: next, covered});
        if (y !== undefined) {
          scroll.current?.scrollTo({y, animated: true});
        }
      },
      // Not in this page, so not this page's to move.
      () => {},
    );
  };

  return (
    <ScrollView
      {...rest}
      ref={scroll}
      testID="form-scroll"
      // Without this the first tap is spent closing the keyboard, so moving
      // between fields takes two taps and reads as the field not responding.
      keyboardShouldPersistTaps="handled"
      scrollEventThrottle={16}
      onScroll={event => {
        offset.current = event.nativeEvent.contentOffset.y;
      }}
      onLayout={event => resized(event.nativeEvent.layout.height)}>
      {children}
    </ScrollView>
  );
}

/** For a tap that opens another screen: the keyboard belongs to the one being left. */
export function leaving<T extends unknown[]>(go?: (...args: T) => void) {
  return (...args: T) => {
    Keyboard.dismiss();
    go?.(...args);
  };
}

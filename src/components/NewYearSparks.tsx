import React, {useEffect, useRef, useState} from 'react';
import {AccessibilityInfo, Animated, Easing, Text} from 'react-native';
import Svg, {Path} from 'react-native-svg';
import {useIsFocused} from '@react-navigation/native';
import {brand, useTheme} from '../theme';

import {newYearSparks as styles} from '../styles';

/** Long enough for the screen the food was logged from to have gone. */
const WAIT_MS = 420;
const PLAY_MS = 1500;

/** Just outside the ring, which is drawn on a 240 square. */
const SPOKES = 24;
const spokes = (wanted: (i: number) => boolean, to: number) =>
  Array.from({length: SPOKES}, (_, i) => i)
    .filter(wanted)
    .map(i => {
      const angle = (2 * Math.PI * i) / SPOKES + 0.13;
      const at = (r: number) =>
        `${(120 + r * Math.cos(angle)).toFixed(1)} ${(120 + r * Math.sin(angle)).toFixed(1)}`;
      return `M${at(111)}L${at(to)}`;
    })
    .join('');
const LONG = spokes(i => i % 4 === 2, 120);
const LONG_TEXT = spokes(i => i % 4 === 0, 120);
const SHORT = spokes(i => i % 2 === 1, 116);

/**
 * Sparks round the ring for the first thing logged in the new year. Once.
 *
 * `first` is that food's id, or nothing until there is one. A diary that had it
 * already when this appeared has had its moment, so opening the app again, or
 * deleting the food and putting it back, does not set it off.
 */
export default function NewYearSparks({first}: {first?: string}) {
  const t = useTheme();
  const focused = useIsFocused();
  const done = useRef(first !== undefined);
  const [playing, setPlaying] = useState(false);
  const life = useRef(new Animated.Value(0)).current;

  // Logged from a screen over this one, so it waits to be looked at.
  const due = first !== undefined && focused;
  useEffect(() => {
    if (!due || done.current) {
      return;
    }
    done.current = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then(still => setPlaying(!still));
  }, [due]);

  useEffect(() => {
    if (!playing) {
      return undefined;
    }
    const running = Animated.timing(life, {
      toValue: 1,
      delay: WAIT_MS,
      duration: PLAY_MS,
      easing: Easing.linear,
      useNativeDriver: true,
    });
    running.start(({finished}) => {
      if (finished) {
        setPlaying(false);
      }
    });
    return () => running.stop();
  }, [playing, life]);

  if (!playing) {
    return null;
  }
  return (
    <Animated.View
      testID="new-year-sparks"
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.over,
        {
          opacity: life.interpolate({
            inputRange: [0, 0.08, 0.7, 1],
            outputRange: [0, 1, 1, 0],
          }),
          transform: [
            {
              scale: life.interpolate({
                inputRange: [0, 0.12, 0.25, 0.7, 1],
                outputRange: [0.84, 0.97, 1, 1, 1.05],
              }),
            },
          ],
        },
      ]}>
      <Svg width={240} height={240} viewBox="0 0 240 240">
        <Path d={LONG} stroke={t.sparks} strokeWidth={3.4} strokeLinecap="round" />
        <Path d={SHORT} stroke={t.sparks} strokeWidth={2.6} strokeLinecap="round" />
        <Path d={LONG_TEXT} stroke={t.text} strokeWidth={3.4} strokeLinecap="round" />
      </Svg>
    </Animated.View>
  );
}

/** The words on the food itself. */
export function FirstOfYear({year}: {year: number}) {
  return (
    <Text style={[styles.tag, {backgroundColor: brand.lime, color: brand.onLime}]}>
      {`First of ${year}`}
    </Text>
  );
}

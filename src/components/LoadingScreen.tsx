import React, {useEffect, useRef} from 'react';
import {Animated, Easing, Text, View} from 'react-native';
import Svg, {Path} from 'react-native-svg';
import {scheme as activeScheme, schemes, timing} from '../theme';
import type {SchemeName} from '../theme';

import {MARK_LENGTH, MARK_PATH, MARK_STROKE_WIDTH} from '../ui/icons';

import {loadingScreen as styles} from '../styles';

/**
 * strokeDashoffset is an SVG attribute, not a transform, so the draw runs on
 * the JS driver — safely: React Native's createAnimatedPropsHook falls back to
 * a re-render for an instance with no setNativeProps, and Fabric's instances
 * have one. One interpolated number on a screen that is already waiting.
 */
const AnimatedPath = Animated.createAnimatedComponent(Path);

type Props = {
  /** Line shown under the mark. Keep it short and plain. */
  message?: string;
  /** Override the scheme set in theme.ts (handy for side-by-side previews). */
  schemeName?: SchemeName;
};

/**
 * Looping loading state: the mark draws itself while the bar sweeps under it.
 *
 * The old art animated three fork tines like a bar chart filling in. The mark
 * is now one unbroken loop, so it animates the way a loop wants to: the stroke
 * draws from its open end to its tail, holds for a beat, then clears from the
 * start, which reads as one continuous line travelling round. Reuse it
 * anywhere the app is waiting.
 *
 * Not a pulse. A logo that breathes in place is a blip, not motion.
 */
export default function LoadingScreen({
  message = 'Getting your day ready',
  schemeName,
}: Props) {
  const palette = (schemeName ? schemes[schemeName] : activeScheme).loading;
  const draw = useRef(new Animated.Value(0)).current;
  const bar = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Draw in, hold, clear out — one cycle, so the three add up to markLoop.
    const drawIn = timing.markLoop * 0.45;
    const hold = timing.markLoop * 0.1;

    const loops = [
      Animated.loop(
        Animated.timing(bar, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ),
      Animated.loop(
        Animated.sequence([
          Animated.timing(draw, {
            toValue: 1,
            duration: drawIn,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: false,
          }),
          Animated.delay(hold),
          Animated.timing(draw, {
            toValue: 2,
            duration: drawIn,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: false,
          }),
        ]),
      ),
    ];

    loops.forEach(loop => loop.start());
    return () => loops.forEach(loop => loop.stop());
  }, [bar, draw]);

  return (
    <View
      style={[styles.screen, {backgroundColor: palette.background}]}
      accessibilityLabel={message}>
      <View style={styles.art}>
        <Svg width="100%" height="100%" viewBox="0 0 64 64">
          <AnimatedPath
            testID="loading-mark"
            d={MARK_PATH}
            fill="none"
            stroke={palette.foreground}
            strokeWidth={MARK_STROKE_WIDTH}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={[MARK_LENGTH, MARK_LENGTH]}
            strokeDashoffset={draw.interpolate({
              // 0: nothing drawn. 1: fully drawn. 2: cleared from the start.
              inputRange: [0, 1, 2],
              outputRange: [MARK_LENGTH, 0, -MARK_LENGTH],
            })}
          />
        </Svg>
      </View>

      <Text style={[styles.brand, {color: palette.foreground}]}>Scranly</Text>

      <View style={[styles.barTrack, {backgroundColor: palette.track}]}>
        <Animated.View
          style={[
            styles.barFill,
            {
              backgroundColor: palette.foreground,
              transform: [
                {
                  translateX: bar.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-60, 160],
                  }),
                },
              ],
            },
          ]}
        />
      </View>

      <Text style={[styles.status, {color: palette.status}]}>{message}</Text>
    </View>
  );
}

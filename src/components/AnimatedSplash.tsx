import React, {useEffect, useRef} from 'react';
import {AccessibilityInfo, Animated, Easing, Text, View, useWindowDimensions} from 'react-native';
import Svg, {Path} from 'react-native-svg';
import {scheme as activeScheme, schemes, timing} from '../theme';
import type {SchemeName} from '../theme';

import {MARK_LENGTH, MARK_PATH, MARK_STROKE_WIDTH} from '../ui/icons';
import {FIREWORKS, FIREWORK_BOX, NEW_YEAR_ICONS} from './fireworks';
import {SPLASH_ICONS, SPLASH_ICON_BIG, SPLASH_LAYOUT} from './splashIcons';
import type {SplashIcon} from './splashIcons';

import {animatedSplash as styles} from '../styles';

/**
 * strokeDashoffset is an SVG attribute rather than a transform, so the draw
 * runs on the JS driver. React Native handles that on the New Architecture:
 * createAnimatedPropsHook falls back to a re-render when an instance has no
 * setNativeProps, and Fabric's own instances do have one.
 *
 * It is the only thing here that does. Everything else runs natively, so
 * drawing the app underneath part-way through does not make it stutter.
 */
const AnimatedPath = Animated.createAnimatedComponent(Path);

/** The mark sits above the middle, with the name under it. Icons leave from it. */
const MARK_Y = -47;

/** The mark at the end of the pull, as a share of its full size. */
const MARK_SMALL = 0.42;

type Props = {
  /**
   * Called as everything is pulled back in, shortly before the splash fades:
   * the moment to draw the app underneath, so there is something to fade to.
   */
  onReveal?: () => void;
  /** Called once the splash has faded away, so it can be taken down. */
  onFinish: () => void;
  /** Override the scheme set in theme.ts (handy for side-by-side previews). */
  schemeName?: SchemeName;
  /** Fireworks in among the icons, and a greeting where the line goes. */
  newYear?: boolean;
};

/**
 * The animated splash. It takes over from the static boot splash that iOS and
 * Android show first, so the background is identical and the handover is
 * invisible.
 *
 * The mark draws itself on, the same motion the loading screen uses, so the
 * two places the logo moves move the same way. It is not a fade: the stroke
 * travels from the loop's open end to its tail while the shape springs up to
 * size, then the name and the line rise under it.
 *
 * While it is still drawing, the things the app is for burst out of it and
 * tumble into place. They hang there for a beat, then all of it is pulled back
 * into the mark and the splash fades to the app.
 */
export default function AnimatedSplash({
  onReveal,
  onFinish,
  schemeName,
  newYear = false,
}: Props) {
  const palette = (schemeName ? schemes[schemeName] : activeScheme).splash;
  const {width, height} = useWindowDimensions();
  const markScale = useRef(new Animated.Value(0.72)).current;
  const markDraw = useRef(new Animated.Value(0)).current;
  const brandShift = useRef(new Animated.Value(12)).current;
  const brandOpacity = useRef(new Animated.Value(0)).current;
  const tagShift = useRef(new Animated.Value(12)).current;
  const tagOpacity = useRef(new Animated.Value(0)).current;
  /** 0 inside the mark, 1 out in place. */
  const burst = useRef(new Animated.Value(0)).current;
  /** The same for the fireworks, which go up a moment behind the icons. */
  const fire = useRef(new Animated.Value(0)).current;
  /** 0 on landing, 1 by the time it is pulled in: a slow float outwards. */
  const drift = useRef(new Animated.Value(0)).current;
  /** 0 out in place, 1 back inside the mark. */
  const pull = useRef(new Animated.Value(0)).current;
  /** The mark and the words leave on their own curves, over the same moment. */
  const shrink = useRef(new Animated.Value(0)).current;
  const words = useRef(new Animated.Value(1)).current;
  const fade = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let cancelled = false;
    let reveal: ReturnType<typeof setTimeout> | undefined;
    let running: Animated.CompositeAnimation | undefined;

    const run = async () => {
      let reduceMotion = false;
      try {
        reduceMotion = await AccessibilityInfo.isReduceMotionEnabled();
      } catch {
        reduceMotion = false;
      }
      if (cancelled) {
        return;
      }

      if (reduceMotion) {
        markScale.setValue(1);
        markDraw.setValue(1);
        brandShift.setValue(0);
        brandOpacity.setValue(1);
        tagShift.setValue(0);
        tagOpacity.setValue(1);
        onFinish();
        return;
      }

      /** One native-driven move, starting `delay` after the splash does. */
      const move = (
        value: Animated.Value,
        toValue: number,
        delay: number,
        duration: number,
        easing: (t: number) => number,
      ) =>
        Animated.timing(value, {toValue, delay, duration, easing, useNativeDriver: true});

      const {brandDelay, brandIn, tagDelay, burstDelay, burstIn} = timing;
      const {pullDelay, pullIn, fadeDelay, fadeOut} = timing;
      const rise = Easing.out(Easing.quad);
      const landed = burstDelay + burstIn;

      running = Animated.parallel([
        Animated.timing(markDraw, {
          toValue: 1,
          duration: timing.markIn,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
        Animated.spring(markScale, {
          toValue: 1,
          damping: 9,
          stiffness: 140,
          mass: 0.8,
          useNativeDriver: true,
        }),
        move(brandOpacity, 1, brandDelay, brandIn, rise),
        move(brandShift, 0, brandDelay, brandIn, rise),
        move(tagOpacity, 1, tagDelay, brandIn, rise),
        move(tagShift, 0, tagDelay, brandIn, rise),
        move(burst, 1, burstDelay, burstIn, Easing.out(Easing.poly(4))),
        move(fire, 1, burstDelay + timing.fireLag, burstIn, Easing.out(Easing.poly(4))),
        move(drift, 1, landed, pullDelay - landed, Easing.linear),
        move(pull, 1, pullDelay, pullIn, Easing.in(Easing.cubic)),
        move(shrink, 1, pullDelay, pullIn, Easing.out(Easing.cubic)),
        move(words, 0, pullDelay, pullIn / 2, Easing.linear),
        move(fade, 0, fadeDelay, fadeOut, rise),
      ]);

      /**
       * Nothing between here and the cancelled check above can unmount this
       * component: the only await is the motion setting, and that is already
       * guarded. A second `if (cancelled) running.stop()` used to sit after
       * this call and could never run — the cleanup below is what stops a
       * started animation.
       */
      reveal = setTimeout(() => onReveal?.(), pullDelay);
      running.start(({finished}) => {
        if (finished && !cancelled) {
          onFinish();
        }
      });
    };

    run();

    return () => {
      cancelled = true;
      running?.stop();
      if (reveal) {
        clearTimeout(reveal);
      }
    };
  }, [
    brandOpacity,
    brandShift,
    burst,
    drift,
    fade,
    fire,
    markDraw,
    markScale,
    onFinish,
    onReveal,
    pull,
    shrink,
    tagOpacity,
    tagShift,
    words,
  ]);

  return (
    <Animated.View
      style={[styles.screen, {backgroundColor: palette.background, opacity: fade}]}>
      {/* Decoration: a screen reader hears the name and nothing else. */}
      <View
        style={styles.icons}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants">
        {(newYear ? NEW_YEAR_ICONS : SPLASH_ICONS).map(icon => (
          <BurstIcon
            key={icon.name}
            icon={icon}
            x={(icon.x * width) / SPLASH_LAYOUT.width}
            y={(icon.y * height) / SPLASH_LAYOUT.height}
            burst={burst}
            drift={drift}
            pull={pull}>
            <Svg width="100%" height="100%" viewBox="0 0 24 24">
              <Path
                d={icon.d}
                fill="none"
                stroke={icon.size > SPLASH_ICON_BIG ? palette.far : palette.foreground}
                strokeWidth={icon.size > SPLASH_ICON_BIG ? 1.5 : icon.size > 40 ? 1.9 : 2.3}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </BurstIcon>
        ))}
        {(newYear ? FIREWORKS : []).map(firework => (
          <BurstIcon
            key={firework.name}
            icon={{...firework, name: `firework-${firework.name}`}}
            x={(firework.x * width) / SPLASH_LAYOUT.width}
            y={(firework.y * height) / SPLASH_LAYOUT.height}
            burst={fire}
            drift={drift}
            pull={pull}>
            <Svg
              width="100%"
              height="100%"
              viewBox={`${-FIREWORK_BOX / 2} ${-FIREWORK_BOX / 2} ${FIREWORK_BOX} ${FIREWORK_BOX}`}>
              {firework.rays.map(ray => (
                <Path
                  key={ray.d}
                  d={ray.d}
                  fill="none"
                  stroke={palette[ray.ink]}
                  strokeWidth={ray.width}
                  strokeLinecap="round"
                />
              ))}
            </Svg>
          </BurstIcon>
        ))}
      </View>
      <Animated.View
        accessibilityRole="image"
        accessibilityLabel="Scranly"
        style={[
          styles.mark,
          {
            transform: [
              {scale: markScale},
              {
                scale: shrink.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1, MARK_SMALL],
                }),
              },
            ],
          },
        ]}>
        <Svg width="100%" height="100%" viewBox="0 0 64 64">
          <AnimatedPath
            testID="splash-mark"
            d={MARK_PATH}
            fill="none"
            stroke={palette.foreground}
            strokeWidth={MARK_STROKE_WIDTH}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={[MARK_LENGTH, MARK_LENGTH]}
            strokeDashoffset={markDraw.interpolate({
              inputRange: [0, 1],
              outputRange: [MARK_LENGTH, 0],
            })}
          />
        </Svg>
      </Animated.View>
      <Animated.Text
        style={[
          styles.brand,
          {color: palette.foreground},
          {
            opacity: Animated.multiply(brandOpacity, words),
            transform: [{translateY: brandShift}],
          },
        ]}>
        Scranly
      </Animated.Text>
      {newYear ? (
        <Animated.View
          style={[
            styles.greeting,
            {
              opacity: Animated.multiply(tagOpacity, words),
              transform: [{translateY: tagShift}],
            },
          ]}>
          <Text style={[styles.greetingTag, {color: palette.foreground}]}>HAPPY NEW YEAR</Text>
          <Text numberOfLines={1} style={[styles.greetingMore, {color: palette.foreground}]}>
            Still one day at a time
          </Text>
        </Animated.View>
      ) : (
        <Animated.Text
          style={[
            styles.tag,
            {color: palette.tag},
            {
              opacity: Animated.multiply(tagOpacity, words),
              transform: [{translateY: tagShift}],
            },
          ]}>
          ONE DAY AT A TIME
        </Animated.Text>
      )}
    </Animated.View>
  );
}

type Moves = {
  burst: Animated.Value;
  drift: Animated.Value;
  pull: Animated.Value;
};

/** One thing thrown: out of the mark in a tumble, a slow float, and back in. */
function BurstIcon({
  icon,
  x,
  y,
  burst,
  drift,
  pull,
  children,
}: Moves & {
  icon: Omit<SplashIcon, 'd'>;
  x: number;
  y: number;
  children: React.ReactNode;
}) {
  const {size, tilt, spin, tumble} = icon;

  /** `from` while it is in the mark, `to` once it has landed. */
  const out = (from: number, to: number) =>
    burst.interpolate({inputRange: [0, 1], outputRange: [from, to]});
  /** `from` until it is pulled, `to` once it is back in. */
  const back = (from: number, to: number) =>
    pull.interpolate({inputRange: [0, 1], outputRange: [from, to]});

  // How far out it is: 1 in place, a little past that by the end of the float.
  const reach = Animated.multiply(
    Animated.multiply(
      burst,
      drift.interpolate({inputRange: [0, 1], outputRange: [1, 1.035]}),
    ),
    back(1, 0),
  );
  const turn = Animated.add(out(tumble[0], 0), back(0, tumble[1]));
  const lean = Animated.add(out(tilt + spin[1] * 90, tilt), back(0, spin[0] * 110));
  const degrees = (value: Animated.AnimatedAddition, by: number) =>
    value.interpolate({inputRange: [0, 360], outputRange: ['0deg', `${360 * by}deg`]});

  return (
    <Animated.View
      testID={`splash-icon-${icon.name}`}
      style={[
        styles.icon,
        {width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2},
        {
          opacity: Animated.multiply(
            burst.interpolate({inputRange: [0, 0.6, 1], outputRange: [0, 1, 1]}),
            pull.interpolate({inputRange: [0, 0.72, 1], outputRange: [1, 1, 0]}),
          ),
          transform: [
            {translateX: reach.interpolate({inputRange: [0, 1], outputRange: [0, x]})},
            {
              translateY: reach.interpolate({
                inputRange: [0, 1],
                outputRange: [MARK_Y, y],
              }),
            },
            {perspective: 600},
            {rotateX: degrees(turn, spin[0] * 0.7)},
            {rotateY: degrees(turn, spin[1])},
            {rotateZ: degrees(lean, 1)},
            {scale: Animated.multiply(out(0.12, 1), back(1, 0.1))},
          ],
        },
      ]}>
      {children}
    </Animated.View>
  );
}

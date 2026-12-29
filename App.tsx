import React, {useCallback, useEffect, useState} from 'react';
import {StatusBar, StyleSheet, Text, View} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import BootSplash from 'react-native-bootsplash';
import AnimatedSplash from './src/components/AnimatedSplash';
import ErrorBoundary from './src/components/ErrorBoundary';
import Root from './src/navigation/Root';
import {
  mmkvDiary,
  mmkvFasting,
  mmkvFoods,
  mmkvMeals,
  mmkvSeen,
  mmkvStore,
  mmkvWeight,
  storeFailure,
} from './src/store/mmkv';
import {isNewYear} from './src/domain/newYear';
import {warnIfUnknown} from './src/version';
import {useTheme} from './src/theme';

/**
 * The splash plays alone, then over the app while it fades, then it is gone.
 * There is no loading phase: every store below answers at once, and the one
 * that might not is `Root`'s to wait for.
 */
type Phase = 'splash' | 'revealing' | 'ready';

/**
 * Setup, on disk. MMKV answers synchronously, so `Root` knows which screen to
 * open in its first render rather than drawing a loading frame while it finds
 * out (ADR-0007).
 *
 * Built once, here, rather than inside the component: one storage instance per
 * process, and `mmkvStore` swallows a missing pod so this cannot stop the app
 * from starting.
 */
const setupStore = mmkvStore();

/**
 * The diary, on disk. Same storage and the same tolerance for a missing pod as
 * the setup store — built once here so it outlives any remount of `Root`.
 */
const diaryStore = mmkvDiary();

/** The foods made in Create a food, so they are there to log again tomorrow. */
const foodStore = mmkvFoods();

/** The saved meals. Links into the foods above, which is where the numbers are. */
const mealStore = mmkvMeals();

/** The weigh-ins, so the trend is a real one and the budget follows the scale. */
const weightStore = mmkvWeight();

/** Fasting: whether it is on, and each fast. A running one has to outlive the app. */
const fastingStore = mmkvFasting();

/**
 * The last release whose what's-new sheet was read. On disk, or the sheet rises
 * on every launch — which is the fastest way to make a changelog hated.
 */
const seenStore = mmkvSeen();

export default function App() {
  const [phase, setPhase] = useState<Phase>('splash');
  // Asked once: a launch that crosses midnight finishes as it started.
  const [newYear] = useState(() => isNewYear(new Date()));

  useEffect(() => {
    // A dev build with no AppVersion module cannot say what changed or when it
    // expires, and would do it silently. This is the only shout about it.
    warnIfUnknown();
    // Hide the static boot splash as soon as React has something on screen.
    BootSplash.hide({fade: true}).catch(() => {});
  }, []);

  const handleReveal = useCallback(() => setPhase('revealing'), []);
  const handleSplashFinish = useCallback(() => setPhase('ready'), []);

  return (
    <SafeAreaProvider>
      {/* The last catch for a render crash: a throw anywhere below becomes a
          screen with a way back, not a blank one (ADR-0006). Inside the
          provider, because the fallback is a Screen and needs the insets. */}
      <ErrorBoundary>
        {phase === 'splash' ? null : <Shell />}
      </ErrorBoundary>
      {phase === 'ready' ? null : (
        <AnimatedSplash
          onReveal={handleReveal}
          onFinish={handleSplashFinish}
          newYear={newYear}
        />
      )}
      {/* Outside the phase switch: a build that cannot remember setup should
          say so from the first frame, not once the splash has finished. */}
      <StoreTrouble />
    </SafeAreaProvider>
  );
}

function Shell() {
  const t = useTheme();
  return (
    <View style={[styles.fill, {backgroundColor: t.bg}]}>
      <StatusBar barStyle={t.statusBar} />
      {/* Setup, diary and created foods all run on MMKV, on disk: what you log
          survives a relaunch, and the store decides whether setup is asked
          (ADR-0007). */}
      <Root
        store={setupStore}
        diary={diaryStore}
        foods={foodStore}
        meals={mealStore}
        weight={weightStore}
        fasting={fastingStore}
        seen={seenStore}
      />
    </View>
  );
}

/**
 * A dev-build readout for the one failure that is otherwise invisible.
 *
 * MMKV not opening means setup is asked on every launch, and the app has no
 * other way of saying so — which is exactly how it got shipped to a phone once
 * and read as the gate not working. Loud in dev, absent in release, because a
 * user cannot act on it and the app still works without its memory.
 *
 * The commonest cause is a JS reload onto a binary built before `pod install`:
 * the pod is in the lockfile and not yet in the app. A full rebuild fixes it.
 */
function StoreTrouble() {
  const reason = storeFailure();
  if (!__DEV__ || reason === undefined) {
    return null;
  }
  return (
    <View style={styles.trouble} pointerEvents="none">
      <Text style={styles.troubleText}>
        {'DEV: setup will not be remembered — MMKV did not open.\n'}
        {reason}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {flex: 1},
  trouble: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#B23F36',
    paddingHorizontal: 12,
    paddingTop: 6,
    paddingBottom: 28,
  },
  troubleText: {color: '#FFFFFF', fontSize: 11, lineHeight: 15},
});

import React from 'react';
import {Pressable, ScrollView, Text, View} from 'react-native';
import Ring from '../components/Ring';
import {Button, Header, Screen, useActionBarInset} from '../ui';
import {ChevronRight} from '../ui/icons';
import UndoBar from '../ui/UndoBar';
import {
  clockWords,
  dayWords,
  eatingWords,
  ended,
  goalAt,
  hoursAndMinutes,
  isForgotten,
  isReached,
  minutesOf,
  pastFasts,
  planName,
  runningFast,
  started,
  timeLeft,
  whenWords,
} from '../domain/fasting';
import type {Fast, FastingPlan} from '../domain/fasting';
import {sizeToFit} from '../lib/fit';
import {brand, type as type_, useTheme} from '../theme';

import {fasting as styles} from '../styles';

/** Across the inside of the ring at the height of the figure. */
const RING_ROOM = 132;

/** Fasting in full: the one that is running, and the ones that are done. */
export default function Fasting({
  plan,
  fasts,
  now,
  undo,
  onBack,
  onPlan,
  onStart,
  onEnd,
  onStopped,
  onTimes,
  onFast,
  onWho,
}: {
  plan: FastingPlan;
  fasts: Fast[];
  now: Date;
  undo?: {message: string; action: string; onPress: () => void};
  onBack?: () => void;
  onPlan?: () => void;
  onStart?: () => void;
  onEnd?: () => void;
  /** Forgotten, so it ends at a time that has to be asked for. */
  onStopped?: () => void;
  /** Change when the running one started. */
  onTimes?: () => void;
  /** A past one, to be changed or deleted. By its id. */
  onFast?: (id: string) => void;
  onWho?: () => void;
}) {
  const t = useTheme();
  const barInset = useActionBarInset();
  const fast = runningFast(fasts);
  const forgotten = fast !== undefined && isForgotten(fast, now);
  const past = pastFasts(fasts);

  const figure = fast ? hoursAndMinutes(minutesOf(fast, now)) : `${plan.goalHours}h`;
  const done = fast !== undefined && isReached(fast, now);
  const caption =
    fast === undefined
      ? (eatingWords(fasts, now) ?? `then ${24 - plan.goalHours} hours to eat`)
      : forgotten
      ? 'Have you stopped?'
      : done
      ? `Your ${fast.goalHours} hours are done`
      : timeLeft(fast, now);

  return (
    <Screen insetBottom={false}>
      <Header
        title="Fasting"
        onBack={onBack}
        right={
          <Pressable
            onPress={onPlan}
            accessibilityRole="button"
            accessibilityLabel={`Change your plan, ${plan.goalHours} hours`}
            style={[styles.plan, {backgroundColor: t.fill}]}>
            <Text style={[styles.planLabel, {color: t.text}]}>{planName(plan.goalHours)}</Text>
          </Pressable>
        }
      />
      <ScrollView style={styles.fill} contentContainerStyle={styles.body}>
        <View style={styles.ring}>
          <Ring
            size={215}
            strokeWidth={15}
            trackColour={t.track}
            arcs={
              fast
                ? [{colour: brand.lime, fraction: minutesOf(fast, now) / (fast.goalHours * 60)}]
                : []
            }
            label={`${figure}, ${caption}`}
          />
          <View style={styles.centre} pointerEvents="none">
            <Text
              allowFontScaling={false}
              style={[
                styles.figure,
                {color: t.text, fontSize: sizeToFit(figure, RING_ROOM, styles.figure.fontSize)},
              ]}>
              {figure}
            </Text>
            <Text
              style={[
                styles.caption,
                {color: done && !forgotten ? t.status.under : t.textMuted},
              ]}>
              {caption}
            </Text>
          </View>
        </View>

        {fast ? (
          <View style={styles.times}>
            <Pressable
              onPress={onTimes}
              accessibilityRole="button"
              accessibilityLabel={`Change when it started, ${whenWords(started(fast), now)}`}
              style={[styles.time, {backgroundColor: t.fill}]}>
              <Text style={[type_.label, {color: t.textMuted}]}>STARTED</Text>
              <Text style={[styles.when, styles.dashed, {color: t.text, borderBottomColor: t.guessLine}]}>
                {whenWords(started(fast), now)}
              </Text>
            </Pressable>
            <View style={[styles.time, {backgroundColor: t.fill}]}>
              <Text style={[type_.label, {color: t.textMuted}]}>{`${fast.goalHours} HOURS AT`}</Text>
              <Text style={[styles.when, {color: t.text}]}>{goalWords(goalAt(fast), now)}</Text>
            </View>
          </View>
        ) : null}

        <Pressable onPress={onWho} accessibilityRole="link" style={styles.care}>
          <Text style={[type_.caption, styles.careText, {color: t.textMuted}]}>
            Feeling unwell? Stop and eat.{' '}
            <Text style={styles.link}>Who shouldn’t fast</Text>
          </Text>
        </Pressable>

        <Text style={[type_.label, styles.label, {color: t.textMuted}]}>PAST FASTS</Text>
        {past.length === 0 ? (
          <Text style={[styles.small, styles.none, {color: t.textMuted}]}>
            None yet. A fast shows here on the day it ended.
          </Text>
        ) : (
          past.map(one => (
            <Pressable
              key={one.id}
              testID="past-fast"
              onPress={() => onFast?.(one.id)}
              accessibilityRole="button"
              accessibilityHint="Change its times or delete it"
              style={[styles.past, {borderBottomColor: t.line}]}>
              <View style={styles.words}>
                <Text style={[type_.bodyStrong, {color: t.text}]}>
                  {dayWords(ended(one)!, now)}
                </Text>
                <Text style={[type_.caption, {color: t.textMuted}]}>
                  {`${whenWords(started(one), now)} to ${clockWords(ended(one)!)}`}
                </Text>
              </View>
              <Text style={[type_.figureMd, {color: t.text}]}>
                {hoursAndMinutes(minutesOf(one, now))}
              </Text>
              <ChevronRight colour={t.textFaint} size={14} />
            </Pressable>
          ))
        )}
      </ScrollView>
      <View style={[styles.actions, {borderTopColor: t.line, paddingBottom: barInset}]}>
        {fast === undefined ? (
          <Button label="Start fast" onPress={onStart} />
        ) : forgotten ? (
          <Button label="Say when you stopped" onPress={onStopped} />
        ) : (
          <Button label="End fast" onPress={onEnd} />
        )}
      </View>
      {undo ? <UndoBar {...undo} /> : null}
    </Screen>
  );
}

/** The goal can be tomorrow, which nothing in the past ever is. */
function goalWords(goal: Date, now: Date): string {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return goal >= next ? `Tomorrow ${clockWords(goal)}` : whenWords(goal, now);
}

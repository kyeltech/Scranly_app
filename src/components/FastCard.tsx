import React from 'react';
import {Pressable, Text, View} from 'react-native';
import type {FastCard as Card} from '../domain/fasting';
import {brand, type as type_, useTheme} from '../theme';

import {fastCard as styles} from '../styles';

const ACTION: Record<Card['kind'], string> = {
  idle: 'Start',
  eating: 'Start',
  running: 'End',
  reached: 'End',
  long: 'Fix it',
};

/** Fasting on Today: how it is going, and the one tap that starts or ends it. */
export default function FastCard({
  card,
  onOpen,
  onAct,
}: {
  card: Card;
  onOpen?: () => void;
  onAct?: () => void;
}) {
  const t = useTheme();
  const ends = card.kind === 'running' || card.kind === 'reached';
  return (
    <View testID="fast-card" style={[styles.card, {backgroundColor: t.fill}]}>
      <View style={styles.row}>
        <Pressable
          onPress={onOpen}
          accessibilityRole="button"
          accessibilityHint="Opens fasting"
          style={styles.words}>
          <Text style={[type_.bodyStrong, styles.title, {color: t.text}]}>{card.title}</Text>
          <Text style={[type_.caption, {color: t.textMuted}]}>{card.sub}</Text>
        </Pressable>
        <Pressable
          onPress={onAct}
          accessibilityRole="button"
          accessibilityLabel={
            card.kind === 'long' ? 'Say when you stopped' : ends ? 'End fast' : 'Start fast'
          }
          style={[styles.act, {backgroundColor: ends ? t.chipOnBg : brand.lime}]}>
          <Text style={[type_.bodyStrong, {color: ends ? t.chipOnText : brand.onLime}]}>
            {ACTION[card.kind]}
          </Text>
        </Pressable>
      </View>
      {card.part === undefined ? null : (
        <View style={[styles.track, {backgroundColor: t.controlLine}]}>
          <View testID="fast-bar" style={[styles.fill, {width: `${card.part * 100}%`}]} />
        </View>
      )}
    </View>
  );
}

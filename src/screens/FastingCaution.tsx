import React from 'react';
import {ScrollView, Text, View} from 'react-native';
import {Button, Header, Screen, useActionBarInset} from '../ui';
import {Close} from '../ui/icons';
import {type as type_, useTheme} from '../theme';

import {fasting as styles} from '../styles';

/**
 * Who should not fast, from the British Heart Foundation's list for the 5:2
 * diet. The line under it about medicines and health conditions is ours, and
 * nobody medical has read this screen yet (ADR-0016).
 */
const WHO = [
  'You’re under 18',
  'You’re pregnant or breastfeeding',
  'You’re underweight',
  'You have diabetes or get low blood sugar',
  'You have, or have had, an eating disorder',
];

export default function FastingCaution({
  asking,
  onBack,
  onFine,
}: {
  /** Before fasting is turned on. Without it this is only something to read. */
  asking: boolean;
  onBack?: () => void;
  onFine?: () => void;
}) {
  const t = useTheme();
  const barInset = useActionBarInset();
  return (
    <Screen insetBottom={false}>
      <Header title="Fasting" onBack={onBack} />
      <ScrollView style={styles.fill} contentContainerStyle={styles.body}>
        <Text style={[styles.heading, {color: t.text}]}>Fasting isn’t for everyone</Text>
        <Text style={[type_.body, styles.lead, {color: t.textMuted}]}>
          Please don’t use this if:
        </Text>
        {WHO.map(who => (
          <View key={who} style={[styles.who, {borderBottomColor: t.line}]}>
            <Close colour={t.status.over} size={14} />
            <Text style={[type_.bodyStrong, styles.words, {color: t.text}]}>{who}</Text>
          </View>
        ))}
        <View style={[styles.box, {backgroundColor: t.fill}]}>
          <Text style={[styles.boxText, {color: t.text}]}>
            Take medicine, or have a health condition? Ask your GP or pharmacist first.
          </Text>
        </View>
        <Text style={[styles.small, {color: t.textMuted}]}>
          If you feel faint, shaky or unwell during a fast, stop and eat.
        </Text>
      </ScrollView>
      <View style={[styles.actions, {borderTopColor: t.line, paddingBottom: barInset}]}>
        {asking ? (
          <>
            <Button label="None of these are me" onPress={onFine} />
            <Button label="Leave fasting off" variant="ghost" onPress={onBack} />
          </>
        ) : (
          <Button label="Back to fasting" variant="ghost" onPress={onBack} />
        )}
      </View>
    </Screen>
  );
}

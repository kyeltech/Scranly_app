import React, {useState} from 'react';
import {Pressable, ScrollView, Text, View} from 'react-native';
import {Button, Header, Screen, Segmented, useActionBarInset} from '../ui';
import {Problem} from '../ui/SheetPage';
import {Plus} from '../ui/icons';
import {useAttempt} from '../ui/useAttempt';
import {LONGEST, SHORTEST, clockWords} from '../domain/fasting';
import {type as type_, useTheme} from '../theme';

import {fasting as styles, portionEdit} from '../styles';

const CHOICES = ['12', '14', '16', '18'];

/** How long to fast. The same screen turns it on, changes it and turns it off. */
export default function FastingPlan({
  goalHours,
  on,
  running = false,
  onBack,
  onSave,
  onTurnOff,
}: {
  goalHours: number;
  on: boolean;
  /** A fast is going, and it keeps the hours it started with. */
  running?: boolean;
  onBack?: () => void;
  /** Rejects when it could not be saved, and this screen says so. */
  onSave?: (goalHours: number) => Promise<void>;
  onTurnOff?: () => Promise<void>;
}) {
  const t = useTheme();
  const barInset = useActionBarInset();
  const [hours, setHours] = useState(goalHours);
  const {failed, attempt} = useAttempt<'save' | 'off'>();
  const changed = hours !== goalHours;
  /** An evening meal at eight, which is only an example. */
  const done = clockWords(new Date(2026, 0, 1, (20 + hours) % 24));

  const step = (way: 1 | -1) => {
    const next = hours + way;
    const no = next < SHORTEST || next > LONGEST;
    return (
      <Pressable
        onPress={no ? undefined : () => setHours(next)}
        disabled={no}
        accessibilityRole="button"
        accessibilityLabel={way === 1 ? 'One hour more' : 'One hour less'}
        accessibilityState={{disabled: no}}
        style={[portionEdit.stepper, {backgroundColor: t.fill}]}>
        {way === 1 ? (
          <Plus colour={no ? t.textFaint : t.text} size={20} />
        ) : (
          <View style={[portionEdit.minus, {backgroundColor: no ? t.textFaint : t.text}]} />
        )}
      </Pressable>
    );
  };

  return (
    <Screen insetBottom={false}>
      <Header title="Your plan" onBack={onBack} />
      <ScrollView style={styles.fill} contentContainerStyle={styles.body}>
        <Text style={[styles.question, {color: t.text}]}>How long do you want to fast?</Text>
        <View style={portionEdit.stepperRow}>
          {step(-1)}
          <View style={portionEdit.amount}>
            <Text testID="goal-hours" style={[portionEdit.figure, {color: t.text}]}>
              {hours}
            </Text>
            <Text style={[portionEdit.unit, {color: t.textMuted}]}>hours</Text>
          </View>
          {step(1)}
        </View>
        <Text style={[type_.bodyStrong, styles.centred, {color: t.textMuted}]}>
          {`Then ${24 - hours} hours to eat`}
        </Text>
        <View style={styles.choices}>
          <Segmented
            options={CHOICES}
            value={String(hours)}
            onChange={choice => setHours(Number(choice))}
          />
        </View>
        <Text style={[type_.caption, styles.centred, {color: t.textMuted}]}>
          {hours === LONGEST
            ? '18 hours is the longest Scranly goes.'
            : 'New to this? 12 or 14 is an easier start.'}
        </Text>

        <Text style={[type_.label, styles.label, {color: t.textMuted}]}>FOR EXAMPLE</Text>
        {[
          ['Last food', '8:00pm'],
          ['Fast done', `${done} the next day`],
        ].map(([name, value]) => (
          <View key={name} style={[styles.example, {borderBottomColor: t.line}]}>
            <Text style={[type_.bodyStrong, styles.words, {color: t.text}]}>{name}</Text>
            <Text style={[type_.caption, {color: t.textMuted}]}>{value}</Text>
          </View>
        ))}
        <Text style={[styles.small, {color: t.textMuted}]}>
          {running
            ? 'The fast you’re on keeps the hours it started with. This is for the next one.'
            : 'You tap to start and tap to end. Your calories and macros stay the same.'}
        </Text>
        {failed ? <Problem>That did not save, so nothing has changed.</Problem> : null}
      </ScrollView>
      <View style={[styles.actions, {borderTopColor: t.line, paddingBottom: barInset}]}>
        <Button
          label={!on ? 'Turn on fasting' : changed ? 'Save changes' : 'No changes yet'}
          disabled={on && !changed}
          onPress={() => {
            attempt('save', onSave && (() => onSave(hours)));
          }}
        />
        {on ? (
          <Button
            label="Turn off fasting"
            variant="ghost"
            onPress={() => {
              attempt('off', onTurnOff);
            }}
          />
        ) : null}
      </View>
    </Screen>
  );
}

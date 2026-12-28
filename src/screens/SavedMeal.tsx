import React, {useState} from 'react';
import {Pressable, ScrollView, Text, View} from 'react-native';
import {Problem} from '../ui/SheetPage';
import Totals from '../ui/Totals';
import {useAttempt} from '../ui/useAttempt';
import {Button, Header, Screen, Segmented, useActionBarInset} from '../ui';
import {foodCount} from '../domain/copy';
import {MEALS} from '../domain/day';
import type {MealName} from '../domain/day';
import type {MealFoods} from '../domain/meals';
import {withThousands} from '../lib/format';
import {type as type_, useTheme} from '../theme';

import {savedMeal as styles} from '../styles';

/** One saved meal: what is in it, and which part of the day to log it to. */
export default function SavedMeal({
  meal,
  to: startsOn,
  onLog,
  onEdit,
  onFood,
  onBack,
}: {
  meal: MealFoods;
  to: MealName;
  /** Rejects when it could not be saved, and this screen says so. */
  onLog?: (to: MealName) => Promise<void>;
  onEdit?: () => void;
  /** A food in it was tapped, to be corrected. */
  onFood?: (id: string) => void;
  onBack?: () => void;
}) {
  const t = useTheme();
  const barInset = useActionBarInset();
  const [to, setTo] = useState(startsOn);
  const {failed, attempt} = useAttempt<'log'>();

  return (
    <Screen insetBottom={false}>
      <Header
        title="Saved meal"
        onBack={onBack}
        right={
          <Pressable
            onPress={onEdit}
            accessibilityRole="button"
            style={[styles.edit, {backgroundColor: t.fill}]}>
            <Text style={[styles.editLabel, {color: t.text}]}>Edit</Text>
          </Pressable>
        }
      />
      <ScrollView contentContainerStyle={[styles.body, {paddingBottom: 106 + barInset}]}>
        <Text style={[styles.name, {color: t.text}]}>{meal.name}</Text>
        <Totals of={meal} />

        <Text style={[type_.label, styles.label, {color: t.textMuted}]}>
          {foodCount(meal.foods.length).toUpperCase()}
        </Text>
        {meal.foods.map(food => (
          <Pressable
            key={food.id}
            onPress={() => onFood?.(food.id)}
            accessibilityRole="button"
            accessibilityLabel={`Edit ${food.name}`}
            style={[styles.row, {borderBottomColor: t.line}]}>
            <View style={styles.words}>
              <Text style={[type_.bodyStrong, {color: t.text}]}>{food.name}</Text>
              <Text style={[type_.caption, {color: t.textMuted}]}>
                {[food.brand, food.portion].filter(Boolean).join(' · ')}
              </Text>
            </View>
            <Text style={[type_.figureMd, {color: t.text}]}>{withThousands(food.kcal)}</Text>
          </Pressable>
        ))}
        <Text style={[styles.note, {color: t.textMuted}]}>
          Numbers come from the foods themselves. Correct a food and this meal follows.
        </Text>

        <Text style={[type_.label, styles.label, {color: t.textMuted}]}>LOG TO</Text>
        <Segmented options={MEALS} value={to} onChange={name => setTo(name as MealName)} />
        {failed ? (
          <Problem>
            That did not save. None of the foods were added, so nothing is half logged.
          </Problem>
        ) : null}
      </ScrollView>
      <View
        style={[
          styles.actions,
          {backgroundColor: t.bg, borderTopColor: t.line, paddingBottom: barInset},
        ]}>
        <Button
          label={`Log to ${to.toLowerCase()}`}
          sub={foodCount(meal.foods.length)}
          onPress={() => {
            attempt('log', onLog && (() => onLog(to)));
          }}
        />
      </View>
    </Screen>
  );
}

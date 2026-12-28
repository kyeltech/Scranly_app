import React from 'react';
import {Pressable, Text, View} from 'react-native';
import {Problem} from '../ui/SheetPage';
import {useAttempt} from '../ui/useAttempt';
import {Button} from '../ui';
import {Bookmark, Plus} from '../ui/icons';
import type {MealFoods} from '../domain/meals';
import {withThousands} from '../lib/format';
import {type as type_, useTheme} from '../theme';

import {addFood, mealList as styles} from '../styles';

/** The Meals tab: every saved meal, and the way to make one. */
export default function MealList({
  meals,
  onOpen,
  onLog,
  onMake,
}: {
  meals: MealFoods[];
  onOpen?: (id: string) => void;
  /** Rejects when it could not be saved, and the list says so. */
  onLog?: (meal: MealFoods) => Promise<void>;
  onMake?: () => void;
}) {
  const t = useTheme();
  const {failed, attempt} = useAttempt<'log'>();

  if (meals.length === 0) {
    return (
      <View style={styles.empty}>
        <View style={[styles.tile, {backgroundColor: t.fill}]}>
          <Bookmark colour={t.text} size={26} />
        </View>
        <Text style={[styles.emptyTitle, {color: t.text}]}>No saved meals yet</Text>
        <Text style={[styles.emptyBody, {color: t.textMuted}]}>
          Put the foods you eat together into one meal, then log them all with a single tap.
        </Text>
        <View style={styles.make}>
          <Button label="Make a meal" onPress={onMake} />
        </View>
        <Text style={[styles.hint, {color: t.textMuted}]}>
          Or open the menu beside a meal on Today and choose Save as a meal.
        </Text>
      </View>
    );
  }

  return (
    <>
      <Text style={[type_.label, {color: t.textMuted}]}>YOUR MEALS</Text>
      {failed ? (
        <Problem>
          That did not save. None of the foods were added, so nothing is half logged.
        </Problem>
      ) : null}
      {meals.map(meal => (
        <View key={meal.id} style={[addFood.row, {borderBottomColor: t.line}]}>
          <Pressable
            onPress={() => onOpen?.(meal.id)}
            accessibilityRole="button"
            accessibilityLabel={meal.name}
            style={addFood.rowMain}>
            <View style={addFood.rowText}>
              <Text style={[type_.bodyStrong, {color: t.text}]}>{meal.name}</Text>
              <Text style={[type_.caption, {color: t.textMuted}]}>
                {meal.foods.map(f => f.name).join(', ')}
              </Text>
            </View>
            <Text style={[type_.figureMd, {color: t.text}]}>{withThousands(meal.kcal)}</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              attempt('log', onLog && (() => onLog(meal)));
            }}
            accessibilityRole="button"
            accessibilityLabel={`Log ${meal.name}`}
            style={[addFood.control, {backgroundColor: t.fill}]}>
            <Plus colour={t.text} size={15} />
          </Pressable>
        </View>
      ))}
      <View style={styles.more}>
        <Button
          label="Make a meal"
          variant="ghost"
          icon={<Plus colour={t.text} size={16} />}
          onPress={onMake}
        />
      </View>
      <Text style={[styles.hint, {color: t.textMuted}]}>
        Tap + to log a meal straight away, or its name to look first.
      </Text>
    </>
  );
}

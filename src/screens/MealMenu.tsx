import React from 'react';
import {Pressable, Text, View} from 'react-native';
import SheetPage from '../ui/SheetPage';
import {Bookmark, ChevronRight, Copy, Plus} from '../ui/icons';
import {foodCount} from '../domain/copy';
import type {CopyMeal} from '../domain/copy';
import type {MealView} from '../domain/day';
import {withThousands} from '../lib/format';
import {type as type_, useTheme} from '../theme';

import {mealMenu as styles} from '../styles';

/** What can be done with a meal on Today, from the dots beside it. */
export default function MealMenu({
  meal,
  before,
  onSave,
  onCopy,
  onAdd,
  onClose,
}: {
  meal: MealView;
  /** The same meal yesterday. Absent when it had nothing, or on a past day. */
  before?: CopyMeal;
  onSave?: () => void;
  onCopy?: () => void;
  onAdd?: () => void;
  onClose?: () => void;
}) {
  const t = useTheme();
  const row = (
    Icon: typeof Plus,
    label: string,
    sub: string,
    onPress: (() => void) | undefined,
  ) => (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={[styles.row, {borderBottomColor: t.line}]}>
      <View style={[styles.tile, {backgroundColor: t.fill}]}>
        <Icon colour={t.text} size={18} />
      </View>
      <View style={styles.words}>
        <Text style={[styles.label, {color: t.text}]}>{label}</Text>
        <Text style={[type_.caption, {color: t.textMuted}]}>{sub}</Text>
      </View>
      <ChevronRight colour={t.textFaint} size={15} />
    </Pressable>
  );
  const size = (foods: number, kcal: number) => `${foodCount(foods)} · ${withThousands(kcal)} kcal`;
  return (
    <SheetPage title={meal.name} sub={size(meal.foods.length, meal.kcal)} onClose={onClose}>
      <View style={styles.rows}>
        {row(Bookmark, 'Save as a meal', 'Log these foods together next time', onSave)}
        {before
          ? row(Copy, 'Copy from yesterday', size(before.entries.length, before.kcal), onCopy)
          : null}
        {row(Plus, 'Add a food', 'Search, scan or quick add', onAdd)}
      </View>
    </SheetPage>
  );
}
